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

    </div>
  `,
  styles: [`
    .dashboard-container { padding: 24px; max-width: 1200px; margin: 0 auto; }
    .header-section { margin-bottom: 32px; }
    .page-title { font-size: 28px; font-weight: 700; color: #1E293B; margin: 0 0 8px 0; }
    .page-subtitle { color: #64748B; margin: 0; }
    
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 24px; margin-bottom: 40px; }
    .stat-card { background: white; border-radius: 20px; padding: 24px; display: flex; align-items: center; gap: 20px; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03); }
    .stat-icon { width: 56px; height: 56px; border-radius: 16px; display: flex; align-items: center; justify-content: center; }
    .stat-info h3 { margin: 0 0 4px 0; font-size: 14px; color: #64748B; font-weight: 500; }
    .stat-value { margin: 0; font-size: 28px; font-weight: 700; color: #1E293B; }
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
    this.clubeService.getAllClubs().subscribe(res => {
      if (res.ok) {
        this.totalClubes = res.dados.length;
      }
    });

    this.playerService.getPlayers(1, 9999).subscribe(dados => {
      this.totalJogadores = dados.length;
    });

    this.campService.listarCampeonatos().subscribe(res => {
      this.totalCampeonatos = res.length;
    });
  }
}
