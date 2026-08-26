import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClubProfileService } from '../../services/club-profile.service';
import { PlayerApiService } from '../../../../core/infrastructure/api/player-api.service';

export interface LineupPlayer {
  id: string;
  name: string;
  photoUrl: string;
  position: string;
  overall: number;
}

export interface ClubLineupData {
  formation: string;
  titulares: { [slotIndex: number]: LineupPlayer | null };
  reservas: LineupPlayer[];
}

@Component({
  selector: 'app-club-lineup',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './club-lineup.component.html',
  styleUrls: ['./club-lineup.component.css']
})
export class ClubLineupComponent implements OnInit {
  clubId = '';
  clubName = '';
  loading = true;
  saving = false;
  
  availablePlayers: LineupPlayer[] = [];
  
  lineup: ClubLineupData = {
    formation: '4-3-3',
    titulares: {
      1: null, 2: null, 3: null, 4: null, 5: null,
      6: null, 7: null, 8: null, 9: null, 10: null, 11: null
    },
    reservas: []
  };

  slots = [
    { index: 9, pos: 'ATA', label: 'Ponta Esq' },
    { index: 10, pos: 'ATA', label: 'Centroavante' },
    { index: 11, pos: 'ATA', label: 'Ponta Dir' },
    { index: 6, pos: 'MEI', label: 'Meia Esq' },
    { index: 7, pos: 'VOL', label: 'Volante' },
    { index: 8, pos: 'MEI', label: 'Meia Dir' },
    { index: 2, pos: 'LAT', label: 'Lat Esq' },
    { index: 3, pos: 'ZAG', label: 'Zagueiro' },
    { index: 4, pos: 'ZAG', label: 'Zagueiro' },
    { index: 5, pos: 'LAT', label: 'Lat Dir' },
    { index: 1, pos: 'GOL', label: 'Goleiro' }
  ];

  showPlayerModal = false;
  selectingSlotIndex: number | null = null;
  selectingForBench = false;
  searchQuery = '';

  constructor(
    private profileService: ClubProfileService,
    private playerApi: PlayerApiService
  ) {}

  ngOnInit(): void {
    this.clubId = localStorage.getItem('loggedClubId') || '';
    if (this.clubId) {
      this.loadData();
    }
  }

  loadData(): void {
    this.loading = true;
    
    // 1. Fetch club details to get name
    this.profileService.getProfile(this.clubId).subscribe({
      next: (res: any) => {
        if (res.ok && res.dados) {
          this.clubName = res.dados.nome;

          // 2. Fetch players for this club
          this.playerApi.getPlayers(1, 1000).subscribe({
            next: (data) => {
              const myPlayers = data.filter(p => p.nomeClube === this.clubName);
              
              this.availablePlayers = myPlayers.map(p => ({
                id: p.id,
                name: p.nomeCompleto,
                photoUrl: p.caminhoFoto || '',
                position: this.getPosicaoNome(p.posicaoPrincipal),
                overall: 75
              }));

              // 3. Fetch saved lineup
              this.profileService.getEscalacao(this.clubId).subscribe({
                next: (escRes) => {
                  if (escRes.ok && escRes.dados && escRes.dados !== '{}') {
                    try {
                      const parsed = JSON.parse(escRes.dados);
                      if (parsed.titulares) {
                        this.lineup = parsed;
                      }
                    } catch (e) {
                      console.error('Error parsing escalacao', e);
                    }
                  }
                  this.loading = false;
                },
                error: () => this.loading = false
              });
            },
            error: () => this.loading = false
          });
        } else {
          this.loading = false;
        }
      },
      error: () => this.loading = false
    });
  }

  getPosicaoNome(idPosicao: number): string {
    const posicoes: Record<number, string> = {
      1: 'GOL', 2: 'LD', 3: 'ZAG', 4: 'LE', 5: 'VOL',
      6: 'MEI', 7: 'PD', 8: 'ATA'
    };
    return posicoes[idPosicao] || 'ATA';
  }

  openPlayerSelection(slotIndex: number): void {
    this.selectingSlotIndex = slotIndex;
    this.selectingForBench = false;
    this.searchQuery = '';
    this.showPlayerModal = true;
  }

  openBenchSelection(): void {
    this.selectingSlotIndex = null;
    this.selectingForBench = true;
    this.searchQuery = '';
    this.showPlayerModal = true;
  }

  closeModal(): void {
    this.showPlayerModal = false;
  }

  get filteredPlayers(): LineupPlayer[] {
    const query = this.searchQuery.toLowerCase();
    
    // Filter out players already in the lineup (titulares or reservas)
    const activeIds = new Set<string>();
    Object.values(this.lineup.titulares).forEach(p => {
      if (p) activeIds.add(p.id);
    });
    this.lineup.reservas.forEach(p => activeIds.add(p.id));

    return this.availablePlayers.filter(p => 
      !activeIds.has(p.id) && p.name.toLowerCase().includes(query)
    );
  }

  handleImageError(player: LineupPlayer): void {
    player.photoUrl = 'assets/default-avatar.png';
  }

  selectPlayer(player: LineupPlayer): void {
    if (this.selectingForBench) {
      this.lineup.reservas.push(player);
    } else if (this.selectingSlotIndex !== null) {
      this.lineup.titulares[this.selectingSlotIndex] = player;
    }
    this.closeModal();
  }

  removePlayer(slotIndex: number, event?: Event): void {
    if (event) event.stopPropagation();
    this.lineup.titulares[slotIndex] = null;
  }

  removeBenchPlayer(index: number): void {
    this.lineup.reservas.splice(index, 1);
  }

  saveLineup(): void {
    this.saving = true;
    const jsonStr = JSON.stringify(this.lineup);
    
    this.profileService.updateEscalacao(this.clubId, jsonStr).subscribe({
      next: (res) => {
        if (res.ok) {
          alert('Escalação salva com sucesso!');
        } else {
          alert('Erro ao salvar: ' + res.mensagem);
        }
        this.saving = false;
      },
      error: () => {
        alert('Falha na conexão ao tentar salvar escalação.');
        this.saving = false;
      }
    });
  }
}
