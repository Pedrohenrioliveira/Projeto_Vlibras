using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BaseApi.Infrastructure.Dados.Migrations
{
    /// <inheritdoc />
    public partial class AddAuditoriaEStatusClube : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "Aprovado",
                table: "clubes",
                type: "tinyint(1)",
                nullable: false,
                defaultValue: false);

            migrationBuilder.CreateTable(
                name: "AuditoriaLogs",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    UsuarioAdminId = table.Column<Guid>(type: "char(36)", nullable: false, collation: "ascii_general_ci"),
                    Acao = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Detalhes = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    DataHora = table.Column<DateTime>(type: "datetime(6)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AuditoriaLogs", x => x.Id);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.UpdateData(
                table: "Campeonatos",
                keyColumn: "Id",
                keyValue: new Guid("11111111-1111-1111-1111-111111111111"),
                columns: new[] { "AtualizadoEm", "CriadoEm" },
                values: new object[] { new DateTime(2026, 8, 25, 17, 37, 32, 500, DateTimeKind.Utc).AddTicks(2677), new DateTime(2026, 8, 25, 17, 37, 32, 500, DateTimeKind.Utc).AddTicks(2672) });

            migrationBuilder.UpdateData(
                table: "Campeonatos",
                keyColumn: "Id",
                keyValue: new Guid("22222222-2222-2222-2222-222222222222"),
                columns: new[] { "AtualizadoEm", "CriadoEm" },
                values: new object[] { new DateTime(2026, 8, 25, 17, 37, 32, 500, DateTimeKind.Utc).AddTicks(2721), new DateTime(2026, 8, 25, 17, 37, 32, 500, DateTimeKind.Utc).AddTicks(2721) });

            migrationBuilder.UpdateData(
                table: "Campeonatos",
                keyColumn: "Id",
                keyValue: new Guid("33333333-3333-3333-3333-333333333333"),
                columns: new[] { "AtualizadoEm", "CriadoEm" },
                values: new object[] { new DateTime(2026, 8, 25, 17, 37, 32, 500, DateTimeKind.Utc).AddTicks(2729), new DateTime(2026, 8, 25, 17, 37, 32, 500, DateTimeKind.Utc).AddTicks(2728) });

            migrationBuilder.UpdateData(
                table: "clubes",
                keyColumn: "Id",
                keyValue: new Guid("11111111-1111-1111-1111-111111111111"),
                columns: new[] { "Aprovado", "AtualizadoEm", "CriadoEm" },
                values: new object[] { false, new DateTime(2026, 8, 25, 17, 37, 32, 500, DateTimeKind.Utc).AddTicks(2961), new DateTime(2026, 8, 25, 17, 37, 32, 500, DateTimeKind.Utc).AddTicks(2960) });

            migrationBuilder.UpdateData(
                table: "jogadores",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000001"),
                columns: new[] { "AtualizadoEm", "CriadoEm" },
                values: new object[] { new DateTime(2026, 8, 25, 17, 37, 32, 500, DateTimeKind.Utc).AddTicks(2864), new DateTime(2026, 8, 25, 17, 37, 32, 500, DateTimeKind.Utc).AddTicks(2863) });

            migrationBuilder.UpdateData(
                table: "usuarios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000001"),
                column: "SenhaHash",
                value: "$2a$11$YSoTDKniYKqQ96K9ejSWxuxpjl/9cI1iRrIx8S9jXvQ1g4xq09ASO");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "AuditoriaLogs");

            migrationBuilder.DropColumn(
                name: "Aprovado",
                table: "clubes");

            migrationBuilder.UpdateData(
                table: "Campeonatos",
                keyColumn: "Id",
                keyValue: new Guid("11111111-1111-1111-1111-111111111111"),
                columns: new[] { "AtualizadoEm", "CriadoEm" },
                values: new object[] { new DateTime(2026, 8, 11, 23, 12, 20, 569, DateTimeKind.Utc).AddTicks(1652), new DateTime(2026, 8, 11, 23, 12, 20, 569, DateTimeKind.Utc).AddTicks(1647) });

            migrationBuilder.UpdateData(
                table: "Campeonatos",
                keyColumn: "Id",
                keyValue: new Guid("22222222-2222-2222-2222-222222222222"),
                columns: new[] { "AtualizadoEm", "CriadoEm" },
                values: new object[] { new DateTime(2026, 8, 11, 23, 12, 20, 569, DateTimeKind.Utc).AddTicks(1669), new DateTime(2026, 8, 11, 23, 12, 20, 569, DateTimeKind.Utc).AddTicks(1668) });

            migrationBuilder.UpdateData(
                table: "Campeonatos",
                keyColumn: "Id",
                keyValue: new Guid("33333333-3333-3333-3333-333333333333"),
                columns: new[] { "AtualizadoEm", "CriadoEm" },
                values: new object[] { new DateTime(2026, 8, 11, 23, 12, 20, 569, DateTimeKind.Utc).AddTicks(1672), new DateTime(2026, 8, 11, 23, 12, 20, 569, DateTimeKind.Utc).AddTicks(1672) });

            migrationBuilder.UpdateData(
                table: "clubes",
                keyColumn: "Id",
                keyValue: new Guid("11111111-1111-1111-1111-111111111111"),
                columns: new[] { "AtualizadoEm", "CriadoEm" },
                values: new object[] { new DateTime(2026, 8, 11, 23, 12, 20, 569, DateTimeKind.Utc).AddTicks(1743), new DateTime(2026, 8, 11, 23, 12, 20, 569, DateTimeKind.Utc).AddTicks(1743) });

            migrationBuilder.UpdateData(
                table: "jogadores",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000001"),
                columns: new[] { "AtualizadoEm", "CriadoEm" },
                values: new object[] { new DateTime(2026, 8, 11, 23, 12, 20, 569, DateTimeKind.Utc).AddTicks(1713), new DateTime(2026, 8, 11, 23, 12, 20, 569, DateTimeKind.Utc).AddTicks(1713) });

            migrationBuilder.UpdateData(
                table: "usuarios",
                keyColumn: "Id",
                keyValue: new Guid("00000000-0000-0000-0000-000000000001"),
                column: "SenhaHash",
                value: "$2a$11$ApOE/jB8WocUtZlV34wVeOzxO3z0eP99w2TW9V9osaOfftetsGuAO");
        }
    }
}
