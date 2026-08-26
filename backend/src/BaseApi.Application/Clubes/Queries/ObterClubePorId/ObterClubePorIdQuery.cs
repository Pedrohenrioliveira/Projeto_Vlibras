using MediatR;
using System;

namespace BaseApi.Application.Clubes.Queries.ObterClubePorId;

public record ObterClubePorIdQuery(Guid Id) : IRequest<ClubeDetalheDto>;

public record ClubeDetalheDto(
    Guid Id,
    Guid UsuarioId,
    string CaminhoEscudo,
    string Nome,
    int AnoFundacao,
    string CidadeEstado,
    string LigaCompeticao,
    string? EstadioPrincipal,
    string? CaminhoCapa,
    string BreveHistoria,
    int TitulosOficiais,
    DateTime CriadoEm,
    DateTime AtualizadoEm
);

