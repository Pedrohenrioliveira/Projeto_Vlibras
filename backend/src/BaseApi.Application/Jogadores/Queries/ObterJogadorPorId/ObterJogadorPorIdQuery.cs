using BaseApi.Domain.Enums;
using MediatR;
using System;

namespace BaseApi.Application.Jogadores.Queries.ObterJogadorPorId;

public record ObterJogadorPorIdQuery(Guid Id) : IRequest<JogadorDetalheDto>;

public record JogadorDetalheDto(
    Guid Id,
    Guid UsuarioId,
    string CaminhoFoto,
    string? CaminhoCapa,
    string NomeCompleto,
    DateTime DataNascimento,
    PePreferencial PePreferencial,
    int Altura,
    double Peso,
    PosicaoJogador PosicaoPrincipal,
    PosicaoJogador? PosicaoSecundaria,
    string BioHistorico,
    Guid? ClubeId,
    string NomeClube,
    int GolsOficiais,
    int TitulosOficiais,
    DateTime CriadoEm,
    DateTime AtualizadoEm
);

