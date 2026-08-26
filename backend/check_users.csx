using System;
using System.Linq;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.EntityFrameworkCore;
using BaseApi.Infrastructure.Dados;

var optionsBuilder = new DbContextOptionsBuilder<AppDbContext>();
optionsBuilder.UseMySql("Server=localhost;Port=3306;Database=baseapi_db;User=root;Password=root;", new MySqlServerVersion(new Version(8, 0, 21)));
using var context = new AppDbContext(optionsBuilder.Options);

var users = context.Usuarios.Select(u => new { u.NomeCompleto, u.Email, u.NomeUsuario, u.PerfilId }).ToList();
foreach(var u in users) {
    Console.WriteLine($"{u.NomeCompleto} | {u.Email} | {u.NomeUsuario} | Perfil: {u.PerfilId}");
}
