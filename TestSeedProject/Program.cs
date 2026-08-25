using System;
using System.Linq;
using BaseApi.Domain.Entidades;
using BaseApi.Domain.Enums;
using BaseApi.Infrastructure.Dados;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

public class TestSeed
{
    public static void Main()
    {
        var services = new ServiceCollection();
        services.AddDbContext<AppDbContext>(options => options.UseInMemoryDatabase("TestDb"));
        var provider = services.BuildServiceProvider();

        using (var scope = provider.CreateScope())
        {
            var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            context.Database.EnsureCreated(); // runs OnModelCreating and adds HasData seeds
            Console.WriteLine("Initial Users Count: " + context.Usuarios.Count());
            
            try
            {
                SeedData.Initialize(context);
                Console.WriteLine("Seed ran successfully!");
                Console.WriteLine("Final Users Count: " + context.Usuarios.Count());
                Console.WriteLine("Final Clubes Count: " + context.Clubes.Count());
                Console.WriteLine("Final Jogadores Count: " + context.Jogadores.Count());
                Console.WriteLine("Final Campeonatos Count: " + context.Campeonatos.Count());
            }
            catch (Exception ex)
            {
                Console.WriteLine("EXCEPTION: " + ex.ToString());
            }
        }
    }
}
