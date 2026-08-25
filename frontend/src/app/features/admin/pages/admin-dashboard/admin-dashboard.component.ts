import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent {
  // Mock data for the dashboard presentation
  stats = {
    totalUsers: 145,
    totalClubs: 32,
    activeTournaments: 4,
    matchesPlayed: 128
  };
}
