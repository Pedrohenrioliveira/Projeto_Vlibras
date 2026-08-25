import { Routes } from '@angular/router';
import { PlayerLayoutComponent } from './core/layout/player-layout/player-layout.component';

import { ClubLayoutComponent } from './core/layout/club-layout/club-layout.component';
import { AdminLayoutComponent } from './core/layout/admin-layout/admin-layout.component';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/pages/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'admin/login',
    loadComponent: () => import('./features/admin/pages/login/admin-login.component').then(m => m.AdminLoginComponent)
  },
  {
    path: 'club',
    component: ClubLayoutComponent,
    children: [
      {
        path: 'home',
        loadComponent: () => import('./features/clubs/pages/club-home/club-home.component').then(m => m.ClubHomeComponent)
      },
      {
        path: 'roster',
        loadComponent: () => import('./features/clubs/pages/club-roster/club-roster.component').then(m => m.ClubRosterComponent)
      },
      {
        path: 'lineup',
        loadComponent: () => import('./features/clubs/pages/club-lineup/club-lineup.component').then(m => m.ClubLineupComponent)
      },
      {
        path: 'requests',
        loadComponent: () => import('./features/clubs/pages/club-requests/club-requests.component').then(m => m.ClubRequestsComponent)
      },
      {
        path: 'tournaments',
        loadComponent: () => import('./features/clubs/pages/club-tournaments/club-tournaments.component').then(m => m.ClubTournamentsComponent)
      },
      {
        path: 'tournaments/:id',
        loadComponent: () => import('./features/clubs/pages/club-tournament-details/club-tournament-details.component').then(m => m.ClubTournamentDetailsComponent)
      },
      {
        path: 'profile',
        loadComponent: () => import('./features/clubs/pages/club-profile-view/club-profile-view.component').then(m => m.ClubProfileViewComponent)
      },
      {
        path: 'profile/edit',
        loadComponent: () => import('./features/clubs/pages/club-profile-edit/club-profile-edit.component').then(m => m.ClubProfileEditComponent)
      },
      {
        path: 'player/:id',
        loadComponent: () => import('./features/players/pages/player-profile-view/player-profile-view.component').then(m => m.PlayerProfileViewComponent)
      },
      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: 'player',
    component: PlayerLayoutComponent,
    children: [
      {
        path: 'home',
        loadComponent: () => import('./features/players/pages/player-home/player-home.component').then(m => m.PlayerHomeComponent)
      },
      {
        path: 'leagues',
        loadComponent: () => import('./features/leagues/pages/league-standings/league-standings.component').then(m => m.LeagueStandingsComponent)
      },
      {
        path: 'tournaments',
        loadComponent: () => import('./features/tournaments/pages/tournament-list/tournament-list.component').then(m => m.TournamentListComponent)
      },
      {
        path: 'profile',
        loadComponent: () => import('./features/players/pages/player-profile-view/player-profile-view.component').then(m => m.PlayerProfileViewComponent)
      },
      {
        path: 'profile/edit',
        loadComponent: () => import('./features/players/pages/player-profile-edit/player-profile-edit.component').then(m => m.PlayerProfileEditComponent)
      },
      {
        path: 'available-clubs',
        loadComponent: () => import('./features/players/pages/available-clubs/available-clubs.component').then(m => m.AvailableClubsComponent)
      },
      {
        path: 'club-requests',
        loadComponent: () => import('./features/club-requests/pages/request-list/request-list.component').then(m => m.RequestListComponent)
      },
      {
        path: 'club/:id',
        loadComponent: () => import('./features/clubs/pages/club-profile-view/club-profile-view.component').then(m => m.ClubProfileViewComponent)
      },
      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: 'admin',
    component: AdminLayoutComponent,
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/admin/pages/dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent)
      },
      {
        path: 'clubs',
        loadComponent: () => import('./features/admin/pages/manage-clubs/admin-clubs.component').then(m => m.AdminClubsComponent)
      },
      {
        path: 'clubs/edit/:id',
        loadComponent: () => import('./features/admin/pages/manage-clubs/admin-club-edit.component').then(m => m.AdminClubEditComponent)
      },
      {
        path: 'players',
        loadComponent: () => import('./features/admin/pages/manage-players/admin-players.component').then(m => m.AdminPlayersComponent)
      },
      {
        path: 'players/edit/:id',
        loadComponent: () => import('./features/admin/pages/manage-players/admin-player-edit.component').then(m => m.AdminPlayerEditComponent)
      },
      {
        path: 'tournaments',
        loadComponent: () => import('./features/clubs/pages/club-tournaments/club-tournaments.component').then(m => m.ClubTournamentsComponent)
      },
      {
        path: 'tournaments/:id',
        loadComponent: () => import('./features/clubs/pages/club-tournament-details/club-tournament-details.component').then(m => m.ClubTournamentDetailsComponent)
      },
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'cadastro-jogador',
    loadComponent: () => import('./features/players/pages/player-register/player-register.component').then(m => m.PlayerRegisterComponent)
  },
  {
    path: 'clube',
    loadComponent: () => import('./features/clubs/pages/club-register/club-register.component').then(m => m.ClubRegisterComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];



