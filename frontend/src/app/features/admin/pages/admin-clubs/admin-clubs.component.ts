import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../services/admin.service';

@Component({
  selector: 'app-admin-clubs',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-clubs.component.html',
  styleUrl: './admin-clubs.component.css'
})
export class AdminClubsComponent implements OnInit {
  clubs: any[] = [];
  loading = true;
  error = '';

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.adminService.getClubs().subscribe({
      next: (data) => {
        this.clubs = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erro ao buscar clubes', err);
        this.error = 'Não foi possível carregar os clubes.';
        this.loading = false;
        
        // Mock fallback
        this.clubs = [
          { id: '1', nome: 'Flamengo', cidadeEstado: 'Rio de Janeiro/RJ', ligaCompeticao: 'Série A' },
          { id: '2', nome: 'Vasco', cidadeEstado: 'Rio de Janeiro/RJ', ligaCompeticao: 'Série A' }
        ];
      }
    });
  }
}
