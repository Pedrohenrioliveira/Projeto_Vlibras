import { Component, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { PlayerApiService } from '../../../../core/infrastructure/api/player-api.service';
import { PlayerResponseData } from '../../../../core/infrastructure/api/dtos/player.dto';
import { FeedApiService } from '../../../../core/infrastructure/api/feed-api.service';
import { PostagemDto } from '../../../../core/infrastructure/api/dtos/feed.dto';
import { ClubRequestService } from '../../../club-requests/services/club-request.service';
import { AuthService } from '../../../auth/services/auth.service';

@Component({
  selector: 'app-player-profile-view',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './player-profile-view.component.html',
  styleUrl: './player-profile-view.component.css'
})
export class PlayerProfileViewComponent implements OnInit {
  player: PlayerResponseData | null = null;
  postagens: PostagemDto[] = [];
  loading = true;
  error = '';
  isOwner = false;
  perfilId = '';

  constructor(
    private route: ActivatedRoute,
    private playerApi: PlayerApiService,
    private feedApi: FeedApiService,
    private requestService: ClubRequestService,
    private authService: AuthService,
    private location: Location, private router: Router
  ) {}

  ngOnInit(): void {
    let id = this.route.snapshot.paramMap.get('id');
    const loggedUserId = localStorage.getItem('loggedUserId');
    
    if (!id) {
      id = loggedUserId;
    }

    if (id) {
      this.perfilId = id;
      this.isOwner = loggedUserId === id;
      this.carregarJogador(id);
    } else {
      this.error = 'ID do jogador não fornecido.';
      this.loading = false;
    }
  }

  carregarJogador(id: string): void {
    this.loading = true;
    this.playerApi.getPlayerById(id).subscribe({
      next: (data: PlayerResponseData) => {
        this.player = data;
        this.carregarFeed(id);
      },
      error: (err: any) => {
        this.error = 'Não foi possível carregar o perfil do jogador.';
        this.loading = false;
        console.error(err);
      }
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
    this.router.navigate(['/player/profile/edit']);
  }

  conviteEnviado = false;

  convidar() {
    const clubId = localStorage.getItem('loggedClubId');
    if (!clubId || !this.perfilId) {
      alert('Erro: ID do Clube ou Jogador não encontrado. Você está logado como Clube?');
      return;
    }

    this.requestService.createRequest(this.perfilId, clubId, 'Gostariamos que você fizesse um teste no nosso clube!').subscribe({
      next: (res) => {
        if (res.ok) {
          this.conviteEnviado = true;
          alert('Convite enviado com sucesso! O jogador receberá a notificação.');
        } else {
          alert('Aviso: ' + res.mensagem);
        }
      },
      error: () => alert('Erro ao enviar o convite.')
    });
  }

  sair() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  getPosicaoNome(idPosicao: number | undefined | null): string {
    if (!idPosicao) return 'Desconhecida';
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

  getPePreferencialNome(pe: number | undefined | null): string {
    if (!pe) return 'Não informado';
    const pes: Record<number, string> = {
      1: 'Esquerdo',
      2: 'Direito',
      3: 'Ambidestro'
    };
    return pes[pe] || 'Não informado';
  }
}
