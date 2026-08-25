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
                return Ok("Seed executado com sucesso! Clubes no banco: " + _context.Clubes.Count() + " | realmadrid existe? " + _context.Usuarios.Any(u => u.NomeUsuario == "realmadrid"));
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
    }
}
