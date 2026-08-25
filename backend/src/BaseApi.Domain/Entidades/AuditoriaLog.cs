using System;

namespace BaseApi.Domain.Entidades;

public class AuditoriaLog
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UsuarioAdminId { get; set; }
    public string Acao { get; set; } = string.Empty;
    public string Detalhes { get; set; } = string.Empty;
    public DateTime DataHora { get; set; } = DateTime.UtcNow;
}
