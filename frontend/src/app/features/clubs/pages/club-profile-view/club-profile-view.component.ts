import { Component, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ClubProfileService, ClubDetails } from '../../services/club-profile.service';
import { FeedApiService } from '../../../../core/infrastructure/api/feed-api.service';
import { PostagemDto } from '../../../../core/infrastructure/api/dtos/feed.dto';
import { PlayerApiService } from '../../../../core/infrastructure/api/player-api.service';
import { PlayerResponseData } from '../../../../core/infrastructure/api/dtos/player.dto';
import { AuthService } from '../../../auth/services/auth.service';
import { ClubRequestService } from '../../../club-requests/services/club-request.service';

@Component({
  selector: 'app-club-profile-view',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './club-profile-view.component.html',
  styleUrl: './club-profile-view.component.css'
})
export class ClubProfileViewComponent implements OnInit {
  club: ClubDetails | null = null;
  postagens: PostagemDto[] = [];
  jogadores: PlayerResponseData[] = [];
  loading = true;
  error = '';
  isOwner = false;
  perfilId = '';

  constructor(
    private route: ActivatedRoute,
    private clubService: ClubProfileService,
    private feedApi: FeedApiService, private playerApi: PlayerApiService,
    private authService: AuthService,
    private requestService: ClubRequestService,
    private location: Location, private router: Router
  ) {}

  ngOnInit(): void {
    let id = this.route.snapshot.paramMap.get('id');
    const loggedClubId = localStorage.getItem('loggedClubId');
    
    if (!id) {
      id = loggedClubId;
    }

    if (id) {
      this.perfilId = id;
      this.isOwner = loggedClubId === id;
      this.carregarClube(id);
    } else {
      this.error = 'ID do clube não fornecido.';
      this.loading = false;
    }
  }

  carregarClube(id: string): void {
    this.loading = true;
    this.clubService.getProfile(id).subscribe({
      next: (res) => {
        if (res.ok) {
          this.club = res.dados;
          this.carregarFeed(id);
          this.carregarJogadores(id);
        } else {
          this.error = res.mensagem;
          this.loading = false;
        }
      },
      error: (err) => {
        this.error = 'Não foi possível carregar o perfil do clube.';
        this.loading = false;
        console.error(err);
      }
    });
  }

  carregarJogadores(perfilId: string): void {
    this.playerApi.getPlayers(1, 100).subscribe({
      next: (res) => {
        this.jogadores = res.filter(j => j.nomeClube === this.club?.nome);
      },
      error: (err) => console.error('Erro ao carregar jogadores do clube', err)
    });
  }

  carregarFeed(perfilId: string): void {
    this.feedApi.obterPostagens(perfilId).subscribe({
      next: (res) => {
        if (res.ok) {
          this.postagens = res.dados;
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Erro ao carregar o feed', err);
        this.loading = false;
      }
    });
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const descricao = prompt('Digite uma legenda (opcional):') || '';

      this.loading = true;
      this.feedApi.adicionarPostagem({
        perfilId: this.perfilId,
        foto: file,
        descricao: descricao
      }).subscribe({
        next: (res) => {
          if (res.ok) {
            this.carregarFeed(this.perfilId);
          }
        },
        error: (err) => {
          console.error('Erro ao postar foto', err);
          alert(`Erro ao realizar a postagem. Detalhes: ${err?.error?.mensagem || err?.message || 'Erro desconhecido'}`);
          this.loading = false;
        }
      });
    }
  }

  voltar(): void {
    this.location.back();
  }

  editarPerfil() {
    this.router.navigate(['/club/profile/edit']);
  }

  solicitacaoEnviada = false;

  verPerfilJogador(id: string): void {
    // Check if we are inside player module or club module route
    if (this.router.url.includes('/player/club')) {
      // this is a player viewing the club, so we just redirect them to another player profile
      // wait, they can't do that easily without a route. Let's just use /player/:id if it exists, or /club/player/:id
    }
    // It's safer to always navigate to /club/player/:id if we are logged as club, or /player/:id? Wait...
    // The easiest is just window.location.href, or better, router.navigate to the same context.
    const baseUrl = this.router.url.split('/')[1]; // 'player' or 'club' or 'admin'
    if(baseUrl === 'club' || baseUrl === 'player') {
        this.router.navigate(['/' + baseUrl + '/player', id]);
    } else {
        this.router.navigate(['/club/player', id]);
    }
  }

  getPosicaoNome(idPosicao: number): string {
    const posicoes: Record<number, string> = { 1: 'Goleiro', 2: 'Lateral Direito', 3: 'Zagueiro', 4: 'Lateral Esquerdo', 5: 'Volante', 6: 'Meio-Campo', 7: 'Ponta', 8: 'Centroavante' };
    return posicoes[idPosicao] || 'Desconhecida';
  }

  solicitarTeste() {
    const jogadorId = localStorage.getItem('loggedUserId');
    if (!jogadorId || !this.perfilId) {
      alert('Erro: ID do Jogador ou Clube nÃ£o encontrado. VocÃª estÃ¡ logado como Jogador?');
      return;
    }

    this.requestService.createRequest(jogadorId, this.perfilId, 'Gostaria de participar do clube!').subscribe({
      next: (res: any) => {
        if (res.ok) {
          this.solicitacaoEnviada = true;
          alert('SolicitaÃ§Ã£o enviada com sucesso! O clube receberÃ¡ a notificaÃ§Ã£o.');
        } else {
          alert('Aviso: ' + res.mensagem);
        }
      },
      error: () => alert('Erro ao enviar a solicitaÃ§Ã£o.')
    });
  }

  sair() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
