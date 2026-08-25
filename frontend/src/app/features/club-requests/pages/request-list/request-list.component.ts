import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ClubRequest, ClubRequestService } from '../../services/club-request.service';

@Component({
  selector: 'app-request-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './request-list.component.html',
  styleUrls: ['./request-list.component.css']
})
export class RequestListComponent implements OnInit {
  requests: ClubRequest[] = [];
  loading = false;
  error: string | null = null;
  activeStatus: number = 1;
  // TODO: Pegar do token autenticado
  jogadorId = localStorage.getItem('loggedUserId') || ''; 

  constructor(private requestService: ClubRequestService) {}

  ngOnInit(): void {
    this.loadRequests();
  }

  get filteredRequests() {
    return this.requests.filter(r => r.status === this.activeStatus);
  }

  onFilterClick(status: number): void {
    this.activeStatus = status;
  }

  loadRequests(): void {
    this.loading = true;
    this.error = null;

    const playerId = localStorage.getItem('loggedUserId') || '';

    this.requestService.getRequests(playerId).subscribe({
      next: (res) => {
        if (res.ok) {
          this.requests = res.dados;
        } else {
          this.error = res.mensagem;
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Erro ao carregar solicitações.';
        this.loading = false;
      }
    });
  }

  getStatusName(statusId: number): string {
    switch(statusId) {
      case 1: return 'Pendente';
      case 2: return 'Aceita';
      case 3: return 'Recusada';
      default: return 'Desconhecido';
    }
  }

  getStatusClass(statusId: number): string {
    switch(statusId) {
      case 1: return 'status-pendente';
      case 2: return 'status-aceita';
      case 3: return 'status-recusada';
      default: return '';
    }
  }

  responderConvite(req: ClubRequest, novoStatus: number): void {
    if (!confirm(`Tem certeza que deseja ${novoStatus === 2 ? 'Aceitar' : 'Recusar'} esta solicitaÃ§Ã£o?`)) return;

    this.requestService.updateStatus(req.id, novoStatus).subscribe({
      next: (res) => {
        if (res.ok) {
          req.status = novoStatus;
          alert(`SolicitaÃ§Ã£o ${novoStatus === 2 ? 'aceita' : 'recusada'} com sucesso!`);
          this.loadRequests();
        } else {
          alert('Erro: ' + res.mensagem);
        }
      },
      error: () => alert('Erro de comunicaÃ§Ã£o ao atualizar o status.')
    });
  }
}
