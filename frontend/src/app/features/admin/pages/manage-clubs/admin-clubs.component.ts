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
          <i class="fas fa-file-excel" style="margin-right: 8px;"></i> Exportar CSV
        </button>
      </div>

      <div class="error-banner" *ngIf="errorMessage">{{ errorMessage }}</div>
      
      <div class="table-container">
        <div class="loading-state" *ngIf="loading"><i class="fas fa-spinner fa-spin"></i> Carregando clubes...</div>
        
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
                <i class="fas fa-trophy text-amber" style="margin-right: 4px;"></i>
                {{ clube.titulosOficiais || 0 }}
              </td>
              <td class="actions-cell">
                <button class="action-btn edit" (click)="editarClube(clube.id)" title="Editar Perfil">
                  <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn delete" (click)="deletarClube(clube.id, clube.nome)" title="Excluir (Banir)">
                  <i class="fas fa-trash"></i>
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
    .action-btn { width: 32px; height: 32px; border-radius: 8px; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s; font-size: 14px; }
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
      next: (res: any) => {
        if (res.ok) {
          this.clubes = res.dados.itens || res.dados;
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
