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
      <div class="header-section">
        <h1 class="page-title">Gerenciar Jogadores</h1>
        <p class="page-subtitle">Lista de jogadores registrados na plataforma.</p>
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
              <th>Idade</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let p of players">
              <td>
                <img [src]="p.caminhoFoto || 'assets/default-avatar.png'" class="table-avatar" alt="Foto">
              </td>
              <td class="font-semibold">{{ p.nomeCompleto }}</td>
              <td><span class="badge">{{ p.posicaoPrincipal || 'N/A' }}</span></td>
              <td>{{ p.dataNascimento | date:'yyyy' }}</td>
              <td class="actions-cell">
                <button class="action-btn edit" (click)="editarJogador(p.id)" title="Editar Perfil">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                </button>
                <button class="action-btn delete" (click)="deletarJogador(p.id, p.nomeCompleto)" title="Excluir (Banir)">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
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
    if (confirm(`Tem certeza que deseja banir/excluir o jogador ${nome}?`)) {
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
}
