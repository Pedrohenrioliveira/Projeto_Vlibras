import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../auth/services/auth.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './admin-login.component.html',
  styleUrls: ['./admin-login.component.css']
})
export class AdminLoginComponent {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private authService = inject(AuthService);

  public mostrarSenha = false;
  public loading = false;
  public errorMessage: string | null = null;

  public formAdmin: FormGroup = this.fb.group({
    email: ['', [Validators.required]],
    senha: ['', [Validators.required]]
  });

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
        manterConectado: false
      };

      this.authService.login(payload).subscribe({
        next: (res) => {
          this.loading = false;
          if (res.ok) {
            // Verifica se Ã© realmente admin
            const perfilNome = res.dados.perfil?.toLowerCase() || '';
            
            if (perfilNome === 'admin') {
              this.authService.salvarSessao(res.dados);
              this.router.navigate(['/admin/dashboard']);
            } else {
              this.errorMessage = 'Acesso Negado: Esta Ã¡rea Ã© exclusiva para Administradores.';
              // Logout opcional se quiser limpar
            }
          } else {
            this.errorMessage = res.mensagem || 'Credenciais invÃ¡lidas.';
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
