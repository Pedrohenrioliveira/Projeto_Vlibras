import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClubProfileService } from '../../../clubs/services/club-profile.service';
import { PlayerApiService } from '../../../../core/infrastructure/api/player-api.service';
import { CampeonatoApiService } from '../../../../core/infrastructure/api/campeonato-api.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard-container">
      <div class="header-section">
        <h1 class="page-title">Dashboard</h1>
        <p class="page-subtitle">Visão geral da plataforma com dados reais.</p>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon" style="background: rgba(59, 130, 246, 0.1); color: #3b82f6;">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
          </div>
          <div class="stat-info">
            <h3>Jogadores Ativos</h3>
            <p class="stat-value">{{ totalJogadores === null ? '...' : totalJogadores }}</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon" style="background: rgba(16, 185, 129, 0.1); color: #10b981;">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
          </div>
          <div class="stat-info">
            <h3>Clubes Registrados</h3>
            <p class="stat-value">{{ totalClubes === null ? '...' : totalClubes }}</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon" style="background: rgba(245, 158, 11, 0.1); color: #f59e0b;">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8"></path><path d="M12 17v4"></path><path d="M7 4h10a5 5 0 0 1 5 5v0a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5v0a5 5 0 0 1 5-5z"></path></svg>
          </div>
          <div class="stat-info">
            <h3>Campeonatos</h3>
            <p class="stat-value">{{ totalCampeonatos === null ? '...' : totalCampeonatos }}</p>
          </div>
        </div>
      </div>
      
      <!-- Placeholder minimalista para não deixar vazio embaixo -->
      <div class="welcome-banner" style="margin-top: 32px; background: white; padding: 32px; border-radius: 20px; box-shadow: 0 4px 20px rgba(0,0,0,0.03); text-align: center;">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom: 16px;"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
        <h2 style="font-size: 20px; font-weight: 700; color: #1E293B; margin-bottom: 8px;">Bem-vindo ao Painel de Administração</h2>
        <p style="color: #64748B; max-width: 600px; margin: 0 auto; line-height: 1.6;">
          Utilize o menu lateral para gerenciar os Clubes, Jogadores e demais entidades do sistema. Todas as métricas acima são geradas em tempo real com base no banco de dados.
        </p>
      </div>

    </div>
  `,
  styles: [`
    .dashboard-container { padding: 24px; max-width: 1200px; margin: 0 auto; }
    .header-section { margin-bottom: 32px; }
    .page-title { font-size: 24px; font-weight: 700; color: #1E293B; margin: 0 0 4px 0; }
    .page-subtitle { color: #64748B; margin: 0; font-size: 14px; }
    
    .stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
    @media (max-width: 1024px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 768px) { .stats-grid { grid-template-columns: 1fr; } }
    
    .stat-card { background: white; border-radius: 20px; padding: 24px; display: flex; align-items: center; gap: 20px; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03); transition: transform 0.2s, box-shadow 0.2s; }
    .stat-card:hover { transform: translateY(-4px); box-shadow: 0 12px 30px rgba(0, 0, 0, 0.06); }
    
    .stat-icon { width: 60px; height: 60px; border-radius: 16px; display: flex; align-items: center; justify-content: center; }
    
    .stat-info h3 { font-size: 14px; font-weight: 600; color: #64748B; margin: 0 0 8px 0; }
    .stat-value { font-size: 28px; font-weight: 800; color: #0F172A; margin: 0; }
  `]
})
export class AdminDashboardComponent implements OnInit {
  private clubeService = inject(ClubProfileService);
  private playerService = inject(PlayerApiService);
  private campService = inject(CampeonatoApiService);

  public totalClubes: number | null = null;
  public totalJogadores: number | null = null;
  public totalCampeonatos: number | null = null;

  ngOnInit() {
    this.clubeService.getAllClubs().subscribe((res: any) => {
      if (res.ok) {
        this.totalClubes = res.dados.total || res.dados.itens?.length || res.dados.length || 0;
      }
    });

    this.playerService.getPlayers(1, 1).subscribe((dados: any) => {
      this.totalJogadores = dados.total || dados.itens?.length || dados.length || 0;
    });

    this.campService.listarCampeonatos().subscribe((res: any) => {
      if (res.ok) {
        this.totalCampeonatos = res.dados?.total || res.dados?.itens?.length || res.dados?.length || res.length || 0;
      }
    });
  }
}
