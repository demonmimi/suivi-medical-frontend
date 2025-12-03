import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class DashboardComponent implements OnInit {
  username: string | null = null;
  role: string | null = null;

  constructor(
    public authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.username = this.authService.getUsername();
    this.role = this.authService.getRole();
  }

  getRoleLabel(): string {
    switch(this.role) {
      case 'ADMIN': return 'Administrateur';
      case 'RESPONSABLE_PROJET': return 'Responsable de Projet';
      case 'DOCTEUR': return 'Docteur';
      case 'INFIRMIER': return 'Infirmier';
      default: return 'Utilisateur';
    }
  }
}
