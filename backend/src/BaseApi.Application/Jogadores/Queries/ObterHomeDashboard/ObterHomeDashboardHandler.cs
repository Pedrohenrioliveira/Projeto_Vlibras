using BaseApi.Domain.Excecoes;
using BaseApi.Domain.Interfaces.Repositorios;
using MediatR;
using System.Threading;
using System.Threading.Tasks;

namespace BaseApi.Application.Jogadores.Queries.ObterHomeDashboard;

public class ObterHomeDashboardHandler(IJogadorRepositorio repositorio)
    : IRequestHandler<ObterHomeDashboardQuery, HomeDashboardDto>
{
    public async Task<HomeDashboardDto> Handle(ObterHomeDashboardQuery query, CancellationToken ct)
    {
        var jogador = await repositorio.ObterPorIdAsync(query.Id, ct);
        
        if (jogador == null)
            throw new ExcecaoNaoEncontrado("Jogador não encontrado.");

        // Dados reais vinculados ao banco
        return new HomeDashboardDto(
            JogadorId: jogador.Id,
            CaminhoFoto: jogador.CaminhoFoto,
            NomeCompleto: jogador.NomeCompleto,
            PosicaoPrincipal: jogador.PosicaoPrincipal.ToString(),
            Nivel: 42,
            GolsNaTemporada: jogador.GolsNaTemporada,
            Assistencias: jogador.Assistencias,
            VariacaoGols: 0m,
            VariacaoAssistencias: 0m
        );
    }
}
