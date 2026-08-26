import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ClubProfileService } from '../../../clubs/services/club-profile.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
const API_URL = 'http://localhost:5000/api';

@Component({
  selector: 'app-admin-club-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="admin-page-container">
      <div class="header-section flex justify-between">
        <div>
          <h1 class="page-title">Editar Clube</h1>
          <p class="page-subtitle">Modifique os dados da conta (e-mail, senha) e do perfil do clube.</p>
        </div>
        <button class="admin-btn admin-btn-outline" (click)="voltar()">Voltar</button>
      </div>

      <div class="loading-state" *ngIf="loading">Carregando dados...</div>
      <div class="error-banner" *ngIf="errorMessage">{{ errorMessage }}</div>
      
      <form [formGroup]="editForm" (ngSubmit)="salvarTudo()" *ngIf="!loading && club">
        <div class="form-grid">
          
          <!-- DADOS DA CONTA -->
          <div class="form-card">
            <h2 class="card-title">Dados da Conta (Sistema)</h2>
            <div class="form-group">
              <label>Nome do Responsável / Clube</label>
              <input type="text" formControlName="nomeCompleto" class="form-control">
            </div>
            <div class="form-group">
              <label>E-mail</label>
              <input type="email" formControlName="email" class="form-control">
            </div>
            
            <hr class="divider">
            <h3 class="card-subtitle">Redefinir Senha</h3>
            <div class="form-group">
              <label>Nova Senha (deixe em branco para não alterar)</label>
              <input type="password" formControlName="novaSenha" class="form-control" placeholder="Nova senha...">
            </div>
          </div>

          <!-- DADOS DO PERFIL -->
          <div class="form-card">
            <h2 class="card-title">Dados do Perfil do Clube</h2>
            <div class="form-group">
              <label>Nome do Clube</label>
              <input type="text" formControlName="nome" class="form-control">
            </div>
            <div class="form-group">
              <label>Ano de Fundação</label>
              <input type="number" formControlName="anoFundacao" class="form-control">
            </div>
            <div class="form-group">
              <label>Cidade / Estado</label>
              <input type="text" formControlName="cidadeEstado" class="form-control">
            </div>
            <div class="form-group">
              <label>Liga / Competição Atual</label>
              <input type="text" formControlName="ligaCompeticao" class="form-control">
            </div>
          </div>
        </div>

        <div class="footer-actions">
          <button type="submit" class="admin-btn admin-btn-primary" [disabled]="editForm.invalid || isSaving">
            <span *ngIf="!isSaving">Salvar Alterações</span>
            <span *ngIf="isSaving">Salvando...</span>
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .admin-page-container { padding: 24px; max-width: 1200px; margin: 0 auto; }
    .header-section { margin-bottom: 32px; display: flex; justify-content: space-between; align-items: center; }
    .page-title { font-size: 24px; font-weight: 700; color: #1E293B; margin: 0 0 4px 0; }
    .page-subtitle { color: #64748B; margin: 0; font-size: 14px; }
    
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px; }
    @media (max-width: 768px) { .form-grid { grid-template-columns: 1fr; } }
    
    .form-card { background: white; border-radius: 20px; padding: 24px; box-shadow: 0 4px 20px rgba(0,0,0,0.03); }
    .card-title { font-size: 18px; font-weight: 700; color: #0F172A; margin: 0 0 20px 0; border-bottom: 1px solid #F1F5F9; padding-bottom: 12px; }
    .card-subtitle { font-size: 14px; font-weight: 600; color: #475569; margin: 16px 0 12px 0; }
    .divider { border: 0; border-top: 1px dashed #E2E8F0; margin: 24px 0; }
    
    .form-group { margin-bottom: 16px; }
    .form-group label { display: block; font-size: 13px; font-weight: 600; color: #475569; margin-bottom: 6px; }
    .form-control { width: 100%; padding: 10px 12px; border-radius: 8px; border: 1px solid #CBD5E1; background: #F8FAFC; outline: none; transition: all 0.2s; }
    .form-control:focus { border-color: #3B82F6; background: white; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1); }
    
    .footer-actions { display: flex; justify-content: flex-end; padding-top: 16px; border-top: 1px solid #E2E8F0; }
    
    .loading-state { padding: 40px; text-align: center; color: #64748B; font-weight: 500; }
    .error-banner { background: #FEE2E2; color: #EF4444; padding: 12px 16px; border-radius: 12px; margin-bottom: 16px; font-weight: 500; }
  `]
})
export class AdminClubEditComponent implements OnInit {
  private clubService = inject(ClubProfileService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);
  
  public clubId = '';
  public club: any = null;
  public loading = true;
  public isSaving = false;
  public errorMessage: string | null = null;
  
  public editForm!: FormGroup;

  ngOnInit(): void {
    this.clubId = this.route.snapshot.paramMap.get('id') || '';
    this.initForm();
    this.carregarClube();
  }

  initForm(): void {
    this.editForm = this.fb.group({
      nomeCompleto: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      novaSenha: [''],
      nome: ['', Validators.required],
      anoFundacao: [0],
      cidadeEstado: [''],
      ligaCompeticao: ['']
    });
  }

  getHeaders() {
    const token = localStorage.getItem('accessToken') || '';
    return {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${token}`
      })
    };
  }

  carregarClube(): void {
    this.loading = true;
    this.clubService.getProfile(this.clubId).subscribe({
      next: (res: any) => {
        if (res.ok) {
          this.club = res.dados;
          
          this.editForm.patchValue({
            nome: this.club.nome,
            anoFundacao: this.club.anoFundacao,
            cidadeEstado: this.club.cidadeEstado,
            ligaCompeticao: this.club.ligaCompeticao
          });

          if (this.club.usuarioId) {
            this.http.get<any>(`${API_URL}/Usuarios/${this.club.usuarioId}`, this.getHeaders()).subscribe({
              next: (resUser) => {
                if (resUser.ok) {
                  this.editForm.patchValue({
                    nomeCompleto: resUser.dados.nomeCompleto,
                    email: resUser.dados.email
                  });
                }
                this.loading = false;
              },
              error: () => { this.loading = false; }
            });
          } else {
            this.loading = false;
          }
        } else {
          this.errorMessage = res.mensagem;
          this.loading = false;
        }
      },
      error: () => {
        this.errorMessage = 'Erro ao carregar dados do clube.';
        this.loading = false;
      }
    });
  }

  salvarTudo(): void {
    if (this.editForm.invalid || !this.club?.usuarioId) return;
    
    this.isSaving = true;
    const formVal = this.editForm.value;
    const usuarioId = this.club.usuarioId;
    
    // 1. Atualizar Conta (Nome, E-mail)
    const contaPayload = {
      nomeCompleto: formVal.nomeCompleto,
      email: formVal.email,
      perfilId: 2, // Perfil de Clube = 2
      ativo: true
    };

    const contaReq = this.http.put<any>(`${API_URL}/Usuarios/${usuarioId}`, contaPayload, this.getHeaders()).pipe(
      catchError(err => of({ error: true, msg: 'Erro na conta: ' + err.message }))
    );

    // 2. Atualizar Perfil do Clube
    const profileReq = this.clubService.updateProfile(this.clubId, {
      clubeId: this.clubId,
      nome: formVal.nome,
      anoFundacao: formVal.anoFundacao,
      cidadeEstado: formVal.cidadeEstado,
      ligaCompeticao: formVal.ligaCompeticao,
      breveHistoria: this.club.breveHistoria || '',
      caminhoEscudo: this.club.caminhoEscudo || ''
    }).pipe(
      catchError(err => of({ error: true, msg: 'Erro no perfil do clube: ' + err.message }))
    );

    // Dispara as 2 chamadas em paralelo
    forkJoin([contaReq, profileReq]).subscribe(([resConta, resProfile]: [any, any]) => {
      let errors = [];
      if (resConta?.error) errors.push(resConta.msg);
      if (resProfile?.error) errors.push(resProfile.msg);

      if (errors.length > 0) {
        alert('Ocorreram erros:\n' + errors.join('\n'));
        this.isSaving = false;
        return;
      }

      // Se passou por tudo, muda a senha se necessário
      if (formVal.novaSenha && formVal.novaSenha.trim().length > 0) {
        this.http.put<any>(`${API_URL}/Usuarios/${usuarioId}/senha`, { novaSenha: formVal.novaSenha }, this.getHeaders()).subscribe({
          next: () => {
            alert('Clube salvo com sucesso! (Incluindo nova senha)');
            this.isSaving = false;
            this.voltar();
          },
          error: () => {
            alert('Dados salvos, mas houve um erro ao mudar a senha.');
            this.isSaving = false;
          }
        });
      } else {
        alert('Clube salvo com sucesso!');
        this.isSaving = false;
        this.voltar();
      }
    });
  }

  voltar(): void {
    this.router.navigate(['/admin/clubs']);
  }
}
