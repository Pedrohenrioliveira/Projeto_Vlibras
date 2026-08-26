import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { PlayerProfileService } from '../../../players/services/player-profile.service';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
const API_URL = 'http://localhost:5000/api';

@Component({
  selector: 'app-admin-player-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="admin-page-container">
      <div class="header-section flex justify-between">
        <div>
          <h1 class="page-title">Editar Jogador</h1>
          <p class="page-subtitle">Modifique os dados da conta (e-mail, senha) e do perfil do jogador.</p>
        </div>
        <button class="admin-btn admin-btn-outline" (click)="voltar()">Voltar</button>
      </div>

      <div class="loading-state" *ngIf="loading">Carregando dados...</div>
      <div class="error-banner" *ngIf="errorMessage">{{ errorMessage }}</div>
      
      <form [formGroup]="editForm" (ngSubmit)="salvarTudo()" *ngIf="!loading && player">
        <div class="form-grid">
          
          <!-- DADOS DA CONTA -->
          <div class="form-card">
            <h2 class="card-title">Dados da Conta (Sistema)</h2>
            <div class="form-group">
              <label>Nome Completo</label>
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
            <h2 class="card-title">Dados do Perfil Físico/Técnico</h2>
            <div class="form-group">
              <label>Data de Nascimento</label>
              <input type="date" formControlName="dataNascimento" class="form-control">
            </div>
            <div class="form-group">
              <label>Altura (cm)</label>
              <input type="number" formControlName="altura" class="form-control">
            </div>
            <div class="form-group">
              <label>Peso (kg)</label>
              <input type="number" formControlName="peso" class="form-control">
            </div>
            <div class="form-group">
              <label>Posição Principal (1 a 11)</label>
              <input type="number" formControlName="posicaoPrincipal" class="form-control">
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
export class AdminPlayerEditComponent implements OnInit {
  private playerService = inject(PlayerProfileService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);
  
  public playerId = '';
  public player: any = null;
  public loading = true;
  public isSaving = false;
  public errorMessage: string | null = null;
  
  public editForm!: FormGroup;

  ngOnInit(): void {
    this.playerId = this.route.snapshot.paramMap.get('id') || '';
    this.initForm();
    this.carregarJogador();
  }

  initForm(): void {
    this.editForm = this.fb.group({
      nomeCompleto: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      novaSenha: [''],
      dataNascimento: [''],
      altura: [0],
      peso: [0],
      posicaoPrincipal: [1]
    });
  }

  carregarJogador(): void {
    this.loading = true;
    this.playerService.getProfile(this.playerId).subscribe({
      next: (res: any) => {
        if (res.ok) {
          this.player = res.dados;
          
          this.editForm.patchValue({
            dataNascimento: this.player.dataNascimento ? new Date(this.player.dataNascimento).toISOString().split('T')[0] : '',
            altura: this.player.altura,
            peso: this.player.peso,
            posicaoPrincipal: this.player.posicaoPrincipal
          });

          if (this.player.usuarioId) {
            this.http.get<any>(`${API_URL}/Usuarios/${this.player.usuarioId}`, this.getHeaders()).subscribe({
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
        this.errorMessage = 'Erro ao carregar dados do jogador.';
        this.loading = false;
      }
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

  salvarTudo(): void {
    if (this.editForm.invalid || !this.player?.usuarioId) return;
    
    this.isSaving = true;
    const formVal = this.editForm.value;
    const usuarioId = this.player.usuarioId;
    
    // 1. Atualizar Conta (Nome, E-mail)
    const contaPayload = {
      nomeCompleto: formVal.nomeCompleto,
      email: formVal.email,
      perfilId: 3, 
      ativo: true
    };

    const contaReq = this.http.put<any>(`${API_URL}/Usuarios/${usuarioId}`, contaPayload, this.getHeaders()).pipe(
      catchError(err => of({ error: true, msg: 'Erro na conta: ' + err.message }))
    );

    // 2. Atualizar Dados Pessoais do Perfil (Nome sincronizado, DataNascimento)
    const personalReq = this.playerService.updatePersonalData(this.playerId, {
      nomeCompleto: formVal.nomeCompleto,
      dataNascimento: formVal.dataNascimento,
      bioHistorico: this.player.bioHistorico || ''
    }).pipe(
      catchError(err => of({ error: true, msg: 'Erro nos dados pessoais: ' + err.message }))
    );

    // 3. Atualizar Dados Físicos do Perfil
    const physicalReq = this.playerService.updatePhysicalData(this.playerId, {
      pePreferencial: this.player.pePreferencial || 1,
      altura: formVal.altura,
      peso: formVal.peso,
      posicaoPrincipal: formVal.posicaoPrincipal,
      posicaoSecundaria: this.player.posicaoSecundaria
    }).pipe(
      catchError(err => of({ error: true, msg: 'Erro nos dados físicos: ' + err.message }))
    );

    // Dispara as 3 chamadas em paralelo
    forkJoin([contaReq, personalReq, physicalReq]).subscribe(([resConta, resPersonal, resPhysical]: [any, any, any]) => {
      let errors = [];
      if (resConta?.error) errors.push(resConta.msg);
      if (resPersonal?.error) errors.push(resPersonal.msg);
      if (resPhysical?.error) errors.push(resPhysical.msg);

      if (errors.length > 0) {
        alert('Ocorreram erros:\n' + errors.join('\n'));
        this.isSaving = false;
        return;
      }

      // Se passou por tudo, muda a senha se necessário
      if (formVal.novaSenha && formVal.novaSenha.trim().length > 0) {
        this.http.put<any>(`${API_URL}/Usuarios/${usuarioId}/senha`, { novaSenha: formVal.novaSenha }, this.getHeaders()).subscribe({
          next: () => {
            alert('Jogador salvo com sucesso! (Incluindo nova senha)');
            this.isSaving = false;
            this.voltar();
          },
          error: () => {
            alert('Dados salvos, mas houve um erro ao mudar a senha.');
            this.isSaving = false;
          }
        });
      } else {
        alert('Jogador salvo com sucesso!');
        this.isSaving = false;
        this.voltar();
      }
    });
  }

  voltar(): void {
    this.router.navigate(['/admin/players']);
  }
}
