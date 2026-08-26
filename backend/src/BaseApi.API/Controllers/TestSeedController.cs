using Microsoft.AspNetCore.Mvc;
using BaseApi.Infrastructure.Dados;
using System;
using System.Linq;

namespace BaseApi.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TestSeedController : ControllerBase
    {
        private readonly AppDbContext _context;
        public TestSeedController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public IActionResult Get()
        {
            try
            {
                SeedData.Initialize(_context);

                // 1. Untangle "club teste" if it hijacked the admin username
                var clubTeste = _context.Usuarios.FirstOrDefault(u => u.Id == Guid.Parse("00000000-0000-0000-0000-000000000001"));
                if (clubTeste != null)
                {
                    clubTeste.NomeUsuario = "clubteste_user";
                    clubTeste.PerfilId = 5; // Perfil de Clube
                    _context.Usuarios.Update(clubTeste);
                }

                // 2. Criar ou resetar o Admin de verdade
                var admin = _context.Usuarios.FirstOrDefault(u => u.Email == "admin@baseapi.com" && u.Id != Guid.Parse("00000000-0000-0000-0000-000000000001"));
                if (admin == null)
                {
                    admin = new BaseApi.Domain.Entidades.Usuario
                    {
                        Id = Guid.NewGuid(),
                        NomeUsuario = "admin",
                        Email = "admin@baseapi.com",
                        NomeCompleto = "Administrador",
                        SenhaHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
                        PerfilId = 1
                    };
                    _context.Usuarios.Add(admin);
                }
                else
                {
                    admin.NomeUsuario = "admin";
                    admin.SenhaHash = BCrypt.Net.BCrypt.HashPassword("Admin@123");
                    admin.PerfilId = 1;
                    _context.Usuarios.Update(admin);
                }
                _context.SaveChanges();

                return Ok("Seed executado com sucesso! Clubes no banco: " + _context.Clubes.Count() + " | admin existe? " + _context.Usuarios.Any(u => u.NomeUsuario == "admin"));
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { 
                    Message = ex.Message, 
                    Inner = ex.InnerException?.Message,
                    Stack = ex.StackTrace 
                });
            }
        }

        [HttpGet("users")]
        public IActionResult GetUsers()
        {
            var users = _context.Usuarios
                .Select(u => new { u.Id, u.NomeCompleto, u.Email, u.NomeUsuario, u.PerfilId })
                .ToList();
            
            var clubes = _context.Clubes
                .Select(c => new { c.Id, c.Nome, c.UsuarioId })
                .ToList();

            return Ok(new { Users = users, Clubes = clubes });
        }
    }
}
