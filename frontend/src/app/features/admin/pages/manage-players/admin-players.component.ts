import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { PlayerApiService } from '../../../../core/infrastructure/api/player-api.service';
import { PlayerResponseData } from '../../../../core/infrastructure/api/dtos/player.dto';

@Component({
  selector: 'app-admin-players',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="admin-page-container">
      <div class="header-section" style="display: flex; justify-content: space-between; align-items: center;">
        <div>
          <h1 class="page-title">Gerenciar Jogadores</h1>
          <p class="page-subtitle">Lista de jogadores registrados na plataforma.</p>
        </div>
        <button class="admin-btn admin-btn-success" (click)="exportToCSV()" title="Baixar relatório em Excel/CSV">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          Exportar CSV
        </button>
      </div>

      <div class="error-banner" *ngIf="errorMessage">{{ errorMessage }}</div>
      
      <div class="table-container">
        <div class="loading-state" *ngIf="loading">Carregando jogadores...</div>
        
        <table class="premium-table" *ngIf="!loading && players.length > 0">
          <thead>
            <tr>
              <th>Foto</th>
              <th>Nome</th>
              <th>Posição</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let p of players">
              <td>
                <img [src]="p.caminhoFoto || 'assets/default-avatar.png'" class="table-avatar" alt="Foto">
              </td>
              <td class="font-semibold" [style.text-decoration]="$any(p).isBanned ? 'line-through' : 'none'">{{ p.nomeCompleto }}</td>
              <td><span class="badge">{{ p.posicaoPrincipal || 'N/A' }}</span></td>
              <td>
                <span class="badge" [style.background]="$any(p).isBanned ? '#dc3545' : '#10b981'" style="color: white;">
                  {{ $any(p).isBanned ? 'Suspenso' : 'Ativo' }}
                </span>
              </td>
              <td class="actions-cell">
                <button class="action-btn edit" (click)="editarJogador($any(p).id)" title="Editar Perfil">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                </button>
                <button class="action-btn delete" *ngIf="!$any(p).isBanned" (click)="suspenderJogador(p)" title="Suspender Jogador">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line></svg>
                </button>
                <button class="action-btn" *ngIf="$any(p).isBanned" (click)="suspenderJogador(p)" title="Reativar Jogador" style="color: #10b981;">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                </button>
              </td>
            </tr>
          </tbody>
        </table>

        <div class="empty-state" *ngIf="!loading && players.length === 0">
          Nenhum jogador registrado no sistema.
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-page-container { padding: 24px; max-width: 1200px; margin: 0 auto; }
    .header-section { margin-bottom: 24px; }
    .page-title { font-size: 24px; font-weight: 700; color: #1E293B; margin: 0 0 4px 0; }
    .page-subtitle { color: #64748B; margin: 0; font-size: 14px; }
    
    .table-container { background: white; border-radius: 20px; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03); overflow: hidden; }
    .premium-table { width: 100%; border-collapse: collapse; text-align: left; }
    .premium-table th { padding: 16px 24px; background: #F8FAFC; color: #475569; font-weight: 600; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #E2E8F0; }
    .premium-table td { padding: 16px 24px; border-bottom: 1px solid #F1F5F9; color: #334155; vertical-align: middle; }
    .premium-table tbody tr:hover { background: #F8FAFC; }
    .premium-table tbody tr:last-child td { border-bottom: none; }
    
    .table-avatar { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; background: #F1F5F9; }
    .font-semibold { font-weight: 600; color: #0F172A; }
    .badge { background: #E2E8F0; color: #475569; padding: 4px 8px; border-radius: 6px; font-size: 12px; font-weight: 600; }
    
    .actions-cell { display: flex; gap: 8px; }
    .action-btn { width: 32px; height: 32px; border-radius: 8px; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; }
    .action-btn.edit { background: #E0E7FF; color: #4F46E5; }
    .action-btn.edit:hover { background: #C7D2FE; }
    .action-btn.delete { background: #FEE2E2; color: #EF4444; }
    .action-btn.delete:hover { background: #FECACA; }
    
    .loading-state, .empty-state { padding: 40px; text-align: center; color: #64748B; font-weight: 500; }
    .error-banner { background: #FEE2E2; color: #EF4444; padding: 12px 16px; border-radius: 12px; margin-bottom: 16px; font-weight: 500; font-size: 14px; }
  `]
})
export class AdminPlayersComponent implements OnInit {
  private playerService = inject(PlayerApiService);
  private router = inject(Router);
  
  public players: PlayerResponseData[] = [];
  public loading = true;
  public errorMessage: string | null = null;

  ngOnInit(): void {
    this.carregarJogadores();
  }

  carregarJogadores(): void {
    this.loading = true;
    this.playerService.getPlayers(1, 100).subscribe({
      next: (dados: PlayerResponseData[]) => {
        this.players = dados;
        this.loading = false;
      },
      error: (err: any) => {
        this.errorMessage = err.message || 'Erro ao carregar jogadores.';
        this.loading = false;
      }
    });
  }

  editarJogador(id: string): void {
    this.router.navigate(['/admin/players/edit', id]);
  }

  deletarJogador(id: string, nome: string): void {
    if (confirm(`Tem certeza que deseja excluir o jogador ${nome}?`)) {
      this.playerService.deletePlayer(id).subscribe({
        next: () => {
          this.players = this.players.filter(p => p.id !== id);
        },
        error: (err: any) => {
          alert(err.message || 'Falha ao excluir.');
        }
      });
    }
  }

  suspenderJogador(player: any): void {
    const acao = player.isBanned ? 'reativar' : 'suspender';
    if (confirm(`Tem certeza que deseja ${acao} o jogador ${player.nomeCompleto}?`)) {
      // Para o TCC: Mock visual da mudança de status (A API real precisaria do update no Usuario.Ativo)
      player.isBanned = !player.isBanned;
    }
  }

  exportToCSV() {
    if (!this.players || this.players.length === 0) return;
    
    const headers = ['ID', 'Nome', 'Posicao', 'Idade'];
    const rows = this.players.map(p => [
      p.id,
      p.nomeCompleto,
      p.posicaoPrincipal || 'N/A',
      p.dataNascimento ? new Date(p.dataNascimento).getFullYear() : 'N/A'
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map(e => e.join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'relatorio_jogadores.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
