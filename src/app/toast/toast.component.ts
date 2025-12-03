import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-toasts',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container position-fixed top-0 end-0 p-3" style="z-index: 9999">
      <div *ngFor="let toast of toastService.toasts"
           class="toast show border-0 shadow-lg mb-2"
           [ngClass]="{
             'toast-success': toast.type === 'success',
             'toast-danger': toast.type === 'danger',
             'toast-warning': toast.type === 'warning',
             'toast-info': toast.type === 'info'
           }"
           style="min-width: 300px; animation: slideIn 0.3s ease-out;"
           role="alert">
        <div class="toast-body p-3">
          <div class="d-flex align-items-center">
            <div class="flex-grow-1">
              <strong class="d-block mb-1">
                {{ toast.type === 'success' ? 'Succès' : toast.type === 'danger' ? 'Erreur' : toast.type === 'warning' ? 'Attention' : 'Information' }}
              </strong>
              <div class="toast-message">{{ toast.message }}</div>
            </div>
            <button type="button" class="btn-close btn-close-white ms-3" (click)="toastService.remove(toast)"></button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @keyframes slideIn {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    .toast-success {
      background: #28a745;
      color: white;
      border-radius: 10px;
    }

    .toast-danger {
      background: #dc3545;
      color: white;
      border-radius: 10px;
    }

    .toast-warning {
      background: #ffc107;
      color: #333;
      border-radius: 10px;
    }

    .toast-info {
      background: #17a2b8;
      color: white;
      border-radius: 10px;
    }

    .toast-message {
      font-size: 0.9rem;
      opacity: 0.95;
    }

    .btn-close-white {
      filter: brightness(0) invert(1);
      opacity: 0.8;
    }

    .btn-close-white:hover {
      opacity: 1;
    }

    .toast-warning .btn-close-white {
      filter: none;
    }
  `]
})
export class ToastComponent {
  constructor(public toastService: ToastService) {}
}
