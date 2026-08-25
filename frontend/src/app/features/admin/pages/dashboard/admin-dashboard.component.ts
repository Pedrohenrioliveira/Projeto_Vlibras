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

      <!-- Nova Seção: Atividades Recentes e Saúde do Sistema -->
      <div class="dashboard-grid">
        <!-- Coluna Principal (Atividades) -->
        <div class="main-column">
          <div class="dashboard-card">
            <div class="card-header">
              <h2>Atividades Recentes</h2>
              <button class="admin-btn admin-btn-outline btn-sm">Ver Tudo</button>
            </div>
            
            <div class="feed-list">
              <div class="feed-item" *ngFor="let act of atividadesRecentes">
                
                <div class="feed-icon" [ngClass]="act.tipo.toLowerCase()">
                  <svg *ngIf="act.icone === 'shield'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                  <svg *ngIf="act.icone === 'user'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                  <svg *ngIf="act.icone === 'trophy'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8"></path><path d="M12 17v4"></path><path d="M7 4h10a5 5 0 0 1 5 5v0a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5v0a5 5 0 0 1 5-5z"></path></svg>
                  <svg *ngIf="act.icone === 'settings'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                </div>
                
                <div class="feed-content">
                  <h4>{{ act.titulo }}</h4>
                  <p>{{ act.desc }}</p>
                </div>
                
                <div class="feed-time">
                  {{ act.tempo }}
                </div>
                
              </div>
            </div>
          </div>
        </div>

        <!-- Coluna Secundária (Métricas de Sistema) -->
        <div class="side-column">
          <div class="dashboard-card">
            <div class="card-header">
              <h2>Saúde do Sistema</h2>
            </div>
            
            <div class="metrics-list">
              <!-- CPU -->
              <div class="metric-item">
                <div class="metric-info">
                  <span class="metric-name">Servidor .NET (CPU)</span>
                  <span class="metric-val">18%</span>
                </div>
                <div class="metric-bar-bg">
                  <div class="metric-bar-fill" style="width: 18%; background: #10b981;"></div>
                </div>
              </div>
              <!-- Banco -->
              <div class="metric-item">
                <div class="metric-info">
                  <span class="metric-name">Banco de Dados (MySQL)</span>
                  <span class="metric-val">45%</span>
                </div>
                <div class="metric-bar-bg">
                  <div class="metric-bar-fill" style="width: 45%; background: #3b82f6;"></div>
                </div>
              </div>
              <!-- Ram -->
              <div class="metric-item">
                <div class="metric-info">
                  <span class="metric-name">Uso de RAM</span>
                  <span class="metric-val">72%</span>
                </div>
                <div class="metric-bar-bg">
                  <div class="metric-bar-fill" style="width: 72%; background: #f59e0b;"></div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Ações Rápidas -->
          <div class="dashboard-card" style="margin-top: 24px;">
            <div class="card-header">
              <h2>Ações Rápidas</h2>
            </div>
            <div class="quick-actions">
              <button class="admin-btn admin-btn-outline" style="width: 100%; justify-content: flex-start; margin-bottom: 8px;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                Gerar Backup Manual
              </button>
              <button class="admin-btn admin-btn-outline" style="width: 100%; justify-content: flex-start;">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                Ver Logs de Erro
              </button>
            </div>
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
    
    .dashboard-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 24px; }
    @media (max-width: 900px) { .dashboard-grid { grid-template-columns: 1fr; } }
    
    .dashboard-card { background: white; border-radius: 20px; padding: 24px; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03); }
    .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
    .card-header h2 { margin: 0; font-size: 18px; font-weight: 700; color: #1E293B; }
    .btn-sm { padding: 6px 12px !important; font-size: 12px !important; }
    
    .feed-list { display: flex; flex-direction: column; gap: 16px; }
    .feed-item { display: flex; gap: 16px; align-items: flex-start; padding-bottom: 16px; border-bottom: 1px solid #F1F5F9; }
    .feed-item:last-child { border-bottom: none; padding-bottom: 0; }
    .feed-icon { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .feed-icon.clube { background: rgba(16, 185, 129, 0.1); color: #10b981; }
    .feed-icon.jogador { background: rgba(59, 130, 246, 0.1); color: #3b82f6; }
    .feed-icon.camp { background: rgba(245, 158, 11, 0.1); color: #f59e0b; }
    .feed-icon.sistema { background: rgba(100, 116, 139, 0.1); color: #64748B; }
    
    .feed-content { flex: 1; }
    .feed-content h4 { margin: 0 0 4px 0; font-size: 14px; font-weight: 600; color: #1E293B; }
    .feed-content p { margin: 0; font-size: 13px; color: #64748B; }
    .feed-time { font-size: 12px; color: #94A3B8; white-space: nowrap; font-weight: 500; }
    
    .metrics-list { display: flex; flex-direction: column; gap: 20px; }
    .metric-item { display: flex; flex-direction: column; gap: 8px; }
    .metric-info { display: flex; justify-content: space-between; font-size: 13px; font-weight: 600; color: #475569; }
    .metric-val { color: #1E293B; }
    .metric-bar-bg { width: 100%; height: 8px; background: #F1F5F9; border-radius: 4px; overflow: hidden; }
    .metric-bar-fill { height: 100%; border-radius: 4px; transition: width 1s ease-out; }
  `]
})
export class AdminDashboardComponent implements OnInit {
  private clubeService = inject(ClubProfileService);
  private playerService = inject(PlayerApiService);
  private campService = inject(CampeonatoApiService);

  public totalClubes: number | null = null;
  public totalJogadores: number | null = null;
  public totalCampeonatos: number | null = null;

  public atividadesRecentes = [
    { tipo: 'CLUBE', icone: 'shield', titulo: 'Novo Clube Registrado', desc: 'O clube Real Madrid FC foi aprovado no sistema.', tempo: 'Há 5 min' },
    { tipo: 'JOGADOR', icone: 'user', titulo: 'Perfil Atualizado', desc: 'Jogador Lucas Silva atualizou seus dados.', tempo: 'Há 25 min' },
    { tipo: 'CAMP', icone: 'trophy', titulo: 'Novo Campeonato', desc: 'Liga de Inverno 2026 foi criada.', tempo: 'Há 2 horas' },
    { tipo: 'SISTEMA', icone: 'settings', titulo: 'Backup Automático', desc: 'Backup do banco de dados MySQL concluído.', tempo: 'Há 4 horas' },
    { tipo: 'CLUBE', icone: 'shield', titulo: 'Atualização de Escudo', desc: 'Santos FC alterou sua foto de perfil.', tempo: 'Ontem' }
  ];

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
