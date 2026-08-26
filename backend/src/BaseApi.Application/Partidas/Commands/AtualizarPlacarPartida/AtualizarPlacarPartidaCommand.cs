using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using BaseApi.Application.Comum.Interfaces;
using BaseApi.Application.Comum.Modelos;
using BaseApi.Domain.Entidades;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace BaseApi.Application.Partidas.Commands.AtualizarPlacarPartida;

public class JogadorDesempenhoDto
{
    public Guid JogadorId { get; set; }
    public int Gols { get; set; }
    public int Assistencias { get; set; }
}

public class AtualizarPlacarPartidaCommand : IRequest<RespostaApi<bool>>
{
    public Guid PartidaId { get; set; }
    public int GolsMandante { get; set; }
    public int GolsVisitante { get; set; }
    public System.Collections.Generic.List<JogadorDesempenhoDto> Desempenhos { get; set; } = new();
}

public class AtualizarPlacarPartidaCommandHandler(IAppDbContext dbContext) : IRequestHandler<AtualizarPlacarPartidaCommand, RespostaApi<bool>>
{
    public async Task<RespostaApi<bool>> Handle(AtualizarPlacarPartidaCommand request, CancellationToken cancellationToken)
    {
        var partida = await dbContext.Partidas
            .Include(p => p.Rodada)
            .FirstOrDefaultAsync(p => p.Id == request.PartidaId, cancellationToken);

        if (partida == null)
            return RespostaApi<bool>.Falha("Partida não encontrada.");

        if (partida.Status == StatusPartida.Finalizada)
            return RespostaApi<bool>.Falha("A partida já foi finalizada. Edições não são permitidas por segurança.");

        var campeonatoId = partida.Rodada.CampeonatoId;

        var classifMandante = await dbContext.Classificacoes
            .FirstOrDefaultAsync(c => c.CampeonatoId == campeonatoId && c.ClubeId == partida.ClubeMandanteId, cancellationToken);
            
        var classifVisitante = await dbContext.Classificacoes
            .FirstOrDefaultAsync(c => c.CampeonatoId == campeonatoId && c.ClubeId == partida.ClubeVisitanteId, cancellationToken);

        if (classifMandante == null || classifVisitante == null)
            return RespostaApi<bool>.Falha("Um ou ambos os clubes não estão com a tabela de classificação inicializada.");

        // Atualizar placar e status da partida
        partida.GolsMandante = request.GolsMandante;
        partida.GolsVisitante = request.GolsVisitante;
        partida.Status = StatusPartida.Finalizada;
        partida.AtualizadoEm = DateTime.UtcNow;

        // Atualizar estatísticas do Mandante
        classifMandante.PartidasJogadas += 1;
        classifMandante.GolsPro += request.GolsMandante;
        classifMandante.GolsContra += request.GolsVisitante;

        // Atualizar estatísticas do Visitante
        classifVisitante.PartidasJogadas += 1;
        classifVisitante.GolsPro += request.GolsVisitante;
        classifVisitante.GolsContra += request.GolsMandante;

        // Lógica de Vitória, Empate, Derrota e Pontos
        if (request.GolsMandante > request.GolsVisitante)
        {
            // Mandante venceu
            classifMandante.Vitorias += 1;
            classifMandante.Pontos += 3;
            classifVisitante.Derrotas += 1;
        }
        else if (request.GolsMandante < request.GolsVisitante)
        {
            // Visitante venceu
            classifVisitante.Vitorias += 1;
            classifVisitante.Pontos += 3;
            classifMandante.Derrotas += 1;
        }
        else
        {
            // Empate
            classifMandante.Empates += 1;
            classifMandante.Pontos += 1;
            classifVisitante.Empates += 1;
            classifVisitante.Pontos += 1;
        }

        if (request.Desempenhos != null && request.Desempenhos.Count > 0)
        {
            var jogadorIds = request.Desempenhos.Select(d => d.JogadorId).ToList();
            var jogadores = await dbContext.Jogadores
                .Where(j => jogadorIds.Contains(j.Id))
                .ToListAsync(cancellationToken);

            foreach (var des in request.Desempenhos)
            {
                var jog = jogadores.FirstOrDefault(j => j.Id == des.JogadorId);
                if (jog != null)
                {
                    jog.GolsNaTemporada += des.Gols;
                    jog.Assistencias += des.Assistencias;
                }
            }
        }

        await dbContext.SaveChangesAsync(cancellationToken);

        return RespostaApi<bool>.Sucesso(true, "Placar atualizado e tabela de classificação calculada com sucesso.");
    }
}
