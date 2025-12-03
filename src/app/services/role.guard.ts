import { inject } from '@angular/core';
import { Router, CanActivateFn, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService, UserRole } from './auth.service';

/**
 * Role Guard - Protects routes based on user roles
 * Usage in routes: canActivate: [roleGuard], data: { roles: ['ADMIN', 'DOCTEUR'] }
 */
export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // First check if user is authenticated
  if (!authService.isAuthenticated()) {
    router.navigate(['/login']);
    return false;
  }

  // Check for role-specific access
  const allowedRoles = route.data['roles'] as UserRole[];

  if (allowedRoles && allowedRoles.length > 0) {
    const userRole = authService.getRole();

    if (!userRole || !allowedRoles.includes(userRole)) {
      // User doesn't have the required role
      console.warn(`Access denied. Required roles: ${allowedRoles.join(', ')}. User role: ${userRole}`);
      router.navigate(['/access-denied']);
      return false;
    }
  }

  return true;
};
