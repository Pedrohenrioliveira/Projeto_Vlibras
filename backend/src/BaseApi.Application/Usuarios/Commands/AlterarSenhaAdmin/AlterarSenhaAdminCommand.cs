using BaseApi.Application.Comum.Interfaces;
using BaseApi.Domain.Excecoes;
using MediatR;
using Microsoft.EntityFrameworkCore;
using BaseApi.Domain.Interfaces.Servicos;
using System.Threading;
using System.Threading.Tasks;

namespace BaseApi.Application.Usuarios.Commands.AlterarSenhaAdmin;

public record AlterarSenhaAdminCommand(Guid UsuarioId, string NovaSenha) : IRequest<Unit>;

public class AlterarSenhaAdminHandler(IAppDbContext context, ISenhaServico senhaServico) : IRequestHandler<AlterarSenhaAdminCommand, Unit>
{
    public async Task<Unit> Handle(AlterarSenhaAdminCommand request, CancellationToken ct)
    {
        var usuario = await context.Usuarios.FirstOrDefaultAsync(u => u.Id == request.UsuarioId, ct);
        if (usuario == null) throw new ExcecaoNaoEncontrado("Usuário não encontrado.");
        usuario.SenhaHash = senhaServico.GerarHash(request.NovaSenha);
        await context.SaveChangesAsync(ct);
        return Unit.Value;
    }
}

