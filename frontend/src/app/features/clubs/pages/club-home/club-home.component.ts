import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ClubProfileService, ClubDetails } from '../../services/club-profile.service';
import { ClubRequestService } from '../../../club-requests/services/club-request.service';
import { PlayerApiService } from '../../../../core/infrastructure/api/player-api.service';
import { CampeonatoApiService } from '../../../../core/infrastructure/api/campeonato-api.service';
import { StandingsTableComponent } from '../../../leagues/components/standings-table/standings-table.component';

@Component({
  selector: 'app-club-home',
  standalone: true,
  imports: [CommonModule, StandingsTableComponent],
  templateUrl: './club-home.component.html',
  styleUrl: './club-home.component.css'
})
export class ClubHomeComponent implements OnInit {
  clubId: string = '';
  clubData: ClubDetails | null = null;
  loading: boolean = true;
  
  activePlayersCount: number = 0;
  newRequestsCount: number = 0;

  activeChampionshipName: string = '';
  standings: any[] = [];
  
  private router = inject(Router);

  constructor(
    private clubProfileService: ClubProfileService,
    private clubRequestService: ClubRequestService,
    private playerApiService: PlayerApiService,
    private campeonatoApi: CampeonatoApiService
  ) {}

  ngOnInit(): void {
    this.clubId = localStorage.getItem('loggedClubId') || '';
    if (this.clubId) {
      this.loadDashboardData();
    } else {
      this.router.navigate(['/login']);
    }
  }

  loadDashboardData(): void {
    this.loading = true;
    
    // 1. Fetch club details
    this.clubProfileService.getProfile(this.clubId).subscribe({
      next: (res) => {
        if (res.ok) {
          this.clubData = res.dados;
          
          // 2. Fetch roster (active players) AFTER we know the club's name
          this.playerApiService.getPlayers(1, 500).subscribe({
            next: (data) => {
              if (data && this.clubData?.nome) {
                const clubPlayers = data.filter(p => p.nomeClube === this.clubData!.nome);
                this.activePlayersCount = clubPlayers.length;
              } else {
                this.activePlayersCount = 0;
              }
            }
          });
        }
      },
      complete: () => {
        this.loading = false;
      }
    });

    // 3. Fetch new requests
    this.clubRequestService.getRequestsForClub(this.clubId).subscribe({
      next: (res: any) => {
        if (res.ok && res.dados) {
          // Status 1 = Pendente (new requests)
          const pendentes = res.dados.filter((r: any) => r.status === 1);
          this.newRequestsCount = pendentes.length;
        }
      }
    });

    // 4. Fetch Active Championship and Standings
    this.campeonatoApi.obterMinhasInscricoes(this.clubId).subscribe({
      next: (res: any) => {
        if (res.ok && res.dados) {
          // Filter approved inscriptions (status = 2 is approved usually, or just grab the first one)
          const inscricao = res.dados.find((i: any) => i.status === 2) || res.dados[0];
          if (inscricao) {
            this.activeChampionshipName = inscricao.campeonatoNome || 'Campeonato Atual';
            this.loadStandings(inscricao.campeonatoId);
          }
        }
      }
    });
  }

  loadStandings(leagueId: string): void {
    this.campeonatoApi.obterClassificacao(leagueId).subscribe({
      next: (res: any) => {
        if (res.ok) {
          this.standings = res.dados.map((c: any, index: number) => ({
            posicao: index + 1,
            clubeId: c.clubeId,
            nomeClube: c.nomeClube,
            escudoUrl: c.caminhoEscudo ? (c.caminhoEscudo.startsWith('http') || c.caminhoEscudo.startsWith('data:') ? c.caminhoEscudo : `http://localhost:5000${c.caminhoEscudo}`) : '',
            pontos: c.pontos,
            jogos: c.partidasJogadas,
            vitorias: c.vitorias,
            empates: c.empates,
            derrotas: c.derrotas,
            golsPro: c.golsPro,
            golsContra: c.golsContra,
            saldoGols: c.saldoGols
          }));
        }
      }
    });
  }

  getClubName(): string {
    return this.clubData?.nome || 'Carregando...';
  }

  getClubShield(): string {
    const shield = this.clubData?.caminhoEscudo;
    if (!shield || shield === 'assets/default-shield.png') return 'assets/default-club.png';
    if (shield.startsWith('data:') || shield.startsWith('http') || shield.startsWith('assets/')) return shield;
    return `data:image/png;base64,${shield}`;
  }
}
