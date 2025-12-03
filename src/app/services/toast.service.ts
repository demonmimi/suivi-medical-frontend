import { Injectable } from '@angular/core';

export interface Toast {
  message: string;
  type: 'success' | 'danger' | 'warning' | 'info';
  delay?: number;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  toasts: Toast[] = [];

  show(message: string, type: 'success' | 'danger' | 'warning' | 'info' = 'success', delay: number = 3000) {
    this.toasts.push({ message, type, delay });
    setTimeout(() => this.remove(this.toasts[0]), delay);
  }

  remove(toast: Toast) {
    this.toasts = this.toasts.filter(t => t !== toast);
  }

  clear() {
    this.toasts = [];
  }
}
