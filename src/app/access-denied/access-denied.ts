import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-access-denied',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './access-denied.html',
  styleUrl: './access-denied.css'
})
export class AccessDeniedComponent {
  constructor(public authService: AuthService) {}
}
