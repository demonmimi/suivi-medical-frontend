import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService, UserRole } from './auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    router.navigate(['/login']);
    return false;
  }

  // Check for role-specific access
  const allowedRoles = route.data['roles'] as UserRole[];
  if (allowedRoles && allowedRoles.length > 0) {
    if (!authService.hasRole(allowedRoles)) {
      router.navigate(['/dashboard']);
      return false;
    }
  }

  return true;
};
