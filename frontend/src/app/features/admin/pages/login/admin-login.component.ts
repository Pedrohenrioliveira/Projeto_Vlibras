import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../auth/services/auth.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterModule],
  templateUrl: './admin-login.component.html',
  styleUrls: ['./admin-login.component.css']
})
export class AdminLoginComponent implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private authService = inject(AuthService);

  public mostrarSenha = false;
  public loading = false;
  public errorMessage: string | null = null;
  public lembrarDados = false;

  public formAdmin: FormGroup = this.fb.group({
    email: ['', [Validators.required]],
    senha: ['', [Validators.required]]
  });

  ngOnInit() {
    const savedEmail = localStorage.getItem('admin_saved_email');
    const savedSenha = localStorage.getItem('admin_saved_senha');
    if (savedEmail && savedSenha) {
      this.formAdmin.patchValue({
        email: savedEmail,
        senha: savedSenha
      });
      this.lembrarDados = true;
    }
  }

  public alternarVisualizacaoSenha(): void {
    this.mostrarSenha = !this.mostrarSenha;
  }

  public aoSubmeter(): void {
    if (this.formAdmin.valid) {
      this.loading = true;
      this.errorMessage = null;

      const payload = {
        login: this.formAdmin.value.email,
        senha: this.formAdmin.value.senha,
        manterConectado: this.lembrarDados
      };

      this.authService.login(payload).subscribe({
        next: (res) => {
          this.loading = false;
          if (res.ok) {
            const perfilNome = res.dados.perfil?.toLowerCase() || '';
            
            if (perfilNome === 'admin' || perfilNome === 'administrador') {
              this.authService.salvarSessao(res.dados);

              // Salvar dados no localStorage se checkbox estiver marcado
              if (this.lembrarDados) {
                localStorage.setItem('admin_saved_email', this.formAdmin.value.email);
                localStorage.setItem('admin_saved_senha', this.formAdmin.value.senha);
              } else {
                localStorage.removeItem('admin_saved_email');
                localStorage.removeItem('admin_saved_senha');
              }

              this.router.navigate(['/admin/dashboard']);
            } else {
              this.errorMessage = 'Acesso Negado: Esta área é exclusiva para Administradores.';
            }
          } else {
            this.errorMessage = res.mensagem || 'Credenciais inválidas.';
          }
        },
        error: (err) => {
          this.loading = false;
          this.errorMessage = err.error?.mensagem || 'Erro ao conectar com o servidor.';
        }
      });
    } else {
      this.formAdmin.markAllAsTouched();
    }
  }
}
