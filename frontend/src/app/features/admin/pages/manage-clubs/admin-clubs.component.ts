import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ClubProfileService, ClubDetails } from '../../../clubs/services/club-profile.service';

@Component({
  selector: 'app-admin-clubs',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="admin-page-container">
      <div class="header-section" style="display: flex; justify-content: space-between; align-items: center;">
        <div>
          <h1 class="page-title">Gerenciar Clubes</h1>
          <p class="page-subtitle">Lista de clubes registrados na plataforma.</p>
        </div>
        <button class="admin-btn admin-btn-success" (click)="exportToCSV()" title="Baixar relatório em Excel/CSV">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          Exportar CSV
        </button>
      </div>

      <div class="error-banner" *ngIf="errorMessage">{{ errorMessage }}</div>
      
      <div class="table-container">
        <div class="loading-state" *ngIf="loading">Carregando clubes...</div>
        
        <table class="premium-table" *ngIf="!loading && clubes.length > 0">
          <thead>
            <tr>
              <th>Logo</th>
              <th>Nome</th>
              <th>Liga</th>
              <th>Títulos</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let clube of clubes">
              <td>
                <img [src]="clube.caminhoEscudo || 'assets/placeholder.png'" class="table-avatar" alt="Escudo">
              </td>
              <td class="font-semibold">{{ clube.nome }}</td>
              <td><span class="badge">{{ clube.ligaCompeticao || 'Sem liga' }}</span></td>
              <td>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-amber" style="margin-right: 4px; vertical-align: text-bottom;"><path d="M8 21h8"></path><path d="M12 17v4"></path><path d="M7 4h10a5 5 0 0 1 5 5v0a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5v0a5 5 0 0 1 5-5z"></path></svg>
                {{ clube.titulosOficiais || 0 }}
              </td>
              <td class="actions-cell">
                <button class="action-btn edit" (click)="editarClube(clube.id)" title="Editar Perfil">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                </button>
                <button class="action-btn delete" (click)="deletarClube(clube.id, clube.nome)" title="Excluir (Banir)">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                </button>
              </td>
            </tr>
          </tbody>
        </table>

        <div class="empty-state" *ngIf="!loading && clubes.length === 0">
          Nenhum clube registrado no sistema.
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
    
    .table-avatar { width: 40px; height: 40px; border-radius: 12px; object-fit: cover; background: #F1F5F9; }
    .font-semibold { font-weight: 600; color: #0F172A; }
    .badge { background: #E2E8F0; color: #475569; padding: 4px 8px; border-radius: 6px; font-size: 12px; font-weight: 600; }
    .text-amber { color: #F59E0B; }
    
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
export class AdminClubsComponent implements OnInit {
  private clubeService = inject(ClubProfileService);
  private router = inject(Router);
  
  public clubes: ClubDetails[] = [];
  public loading = true;
  public errorMessage: string | null = null;

  ngOnInit(): void {
    this.carregarClubes();
  }

  carregarClubes(): void {
    this.loading = true;
    this.clubeService.getAllClubs().subscribe({
      next: (res) => {
        if (res.ok) {
          this.clubes = res.dados;
        } else {
          this.errorMessage = res.mensagem;
        }
        this.loading = false;
      },
      error: (err: any) => {
        this.errorMessage = 'Erro ao carregar clubes.';
        this.loading = false;
      }
    });
  }

  editarClube(id: string): void {
    this.router.navigate(['/admin/clubs/edit', id]);
  }

  deletarClube(id: string, nome: string): void {
    if (confirm(`Tem certeza que deseja banir/excluir o clube ${nome}? Esta ação pode não ser reversível.`)) {
      this.clubeService.deleteClub(id).subscribe({
        next: (res) => {
          if (res.ok) {
            this.clubes = this.clubes.filter(c => c.id !== id);
          } else {
            alert(res.mensagem || 'Falha ao excluir.');
          }
        },
        error: (err: any) => {
          alert('Erro de conexão ao tentar excluir.');
        }
      });
    }
  }

  exportToCSV() {
    if (!this.clubes || this.clubes.length === 0) return;
    const headers = ['ID', 'Nome', 'Liga', 'Ano Fundacao', 'Cidade'];
    const rows = this.clubes.map(c => [
      c.id, c.nome, c.ligaCompeticao || 'Sem Liga', c.anoFundacao || '', c.cidadeEstado || ''
    ]);
    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'relatorio_clubes.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
