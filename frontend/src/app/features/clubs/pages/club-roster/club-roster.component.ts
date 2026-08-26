import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { PlayerApiService } from '../../../../core/infrastructure/api/player-api.service';
import { ClubProfileService } from '../../services/club-profile.service';
import { FormsModule } from '@angular/forms';
import { PlayerResponseData } from '../../../../core/infrastructure/api/dtos/player.dto';

@Component({
  selector: 'app-club-roster',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './club-roster.component.html',
  styleUrl: './club-roster.component.css'
})
export class ClubRosterComponent implements OnInit {
  players: PlayerResponseData[] = [];
  filteredPlayers: PlayerResponseData[] = [];
  searchTerm: string = '';
  loading = true;
  error = '';
  clubId = '';
  clubName = '';

  constructor(
    private playerApi: PlayerApiService,
    private clubService: ClubProfileService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.clubId = localStorage.getItem('loggedClubId') || '';
    if (!this.clubId) {
      this.router.navigate(['/login']);
      return;
    }
    
    this.carregarDados();
  }

  carregarDados(): void {
    this.loading = true;
    
    // 1. Pega os dados do clube para saber o nome
    this.clubService.getProfile(this.clubId).subscribe({
      next: (res) => {
        if (res.ok && res.dados) {
          this.clubName = res.dados.nome;
          
          // 2. Busca os jogadores e filtra pelo nome do clube
          this.playerApi.getPlayers(1, 1000).subscribe({
            next: (data) => {
              const myPlayers = data.filter(p => p.nomeClube === this.clubName);
              this.players = myPlayers;
              this.filteredPlayers = myPlayers;
              this.loading = false;
            },
            error: (err) => {
              this.error = 'Não foi possível carregar os jogadores.';
              this.loading = false;
              console.error(err);
            }
          });
          
        } else {
          this.error = 'Não foi possível carregar o clube.';
          this.loading = false;
        }
      },
      error: (err) => {
        this.error = 'Erro ao carregar os dados.';
        this.loading = false;
      }
    });
  }

  filterPlayers(): void {
    if (!this.searchTerm) {
      this.filteredPlayers = [...this.players];
      return;
    }
    const term = this.searchTerm.toLowerCase();
    this.filteredPlayers = this.players.filter(p => 
      p.nomeCompleto.toLowerCase().includes(term)
    );
  }

  verPerfil(id: string): void {
    this.router.navigate(['/club/player', id]);
  }

  getPosicaoNome(idPosicao: number): string {
    const posicoes: Record<number, string> = {
      1: 'Goleiro',
      2: 'Lateral Direito',
      3: 'Zagueiro',
      4: 'Lateral Esquerdo',
      5: 'Volante',
      6: 'Meio-Campo',
      7: 'Ponta',
      8: 'Centroavante'
    };
    return posicoes[idPosicao] || 'Desconhecida';
  }
}
