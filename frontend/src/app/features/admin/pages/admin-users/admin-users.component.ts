import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../services/admin.service';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-users.component.html',
  styleUrl: './admin-users.component.css'
})
export class AdminUsersComponent implements OnInit {
  users: any[] = [];
  loading = true;
  error = '';

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.adminService.getUsers().subscribe({
      next: (data) => {
        this.users = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erro ao buscar usuários', err);
        this.error = 'Não foi possível carregar os usuários.';
        this.loading = false;
        
        // Mock fallback if API endpoint is not ready or errors out (good for TCC demo safety)
        this.users = [
          { id: '1', nome: 'Admin Sistema', email: 'admin@futbase.com', perfil: 'Administrador' },
          { id: '2', nome: 'João Jogador', email: 'joao@gmail.com', perfil: 'Jogador' },
          { id: '3', nome: 'Clube Flamengo', email: 'fla@gmail.com', perfil: 'Clube' }
        ];
      }
    });
  }
}
