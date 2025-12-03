import { Routes } from '@angular/router';
import { authGuard } from './services/auth.guard';
import { roleGuard } from './services/role.guard';

export const routes: Routes = [
  // Public routes
  {
    path: 'login',
    loadComponent: () =>
      import('./login/login')
      .then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./register/register')
      .then(m => m.RegisterComponent)
  },
  {
    path: 'home',
    loadComponent: () =>
      import('./home/home')
      .then(m => m.HomeComponent)
  },
  {
    path: 'access-denied',
    loadComponent: () =>
      import('./access-denied/access-denied')
      .then(m => m.AccessDeniedComponent)
  },

  // Protected routes - require authentication
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./dashboard/dashboard')
      .then(m => m.DashboardComponent),
    canActivate: [authGuard]
  },

  // All authenticated users can view, but permissions differ
  {
    path: 'departements',
    loadComponent: () =>
      import('./departements/departements')
      .then(m => m.DepartementsComponent),
    canActivate: [authGuard]
  },
  {
    path: 'employes',
    loadComponent: () =>
      import('./employes/employes')
      .then(m => m.EmployesComponent),
    canActivate: [authGuard]
  },
  {
    path: 'projets',
    loadComponent: () =>
      import('./projets/projets')
      .then(m => m.ProjetsComponent),
    canActivate: [authGuard]
  },

  // Role-specific routes
  {
    path: 'projets/suivi/:id',
    loadComponent: () =>
      import('./projet-suivi/projet-suivi')
      .then(m => m.ProjetSuiviComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'RESPONSABLE_PROJET'] }
  },
  {
    path: 'patients',
    loadComponent: () =>
      import('./patients/patients')
      .then(m => m.PatientsComponent),
    canActivate: [authGuard]
  },
  {
    path: 'dossiers',
    loadComponent: () =>
      import('./dossiers/dossiers')
      .then(m => m.DossiersComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'RESPONSABLE_PROJET', 'DOCTEUR', 'INFIRMIER'] }
  },
  {
    path: 'dossiers/patient/:patientId',
    loadComponent: () =>
      import('./dossiers/dossiers')
      .then(m => m.DossiersComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'RESPONSABLE_PROJET', 'DOCTEUR', 'INFIRMIER'] }
  },

  // Examination workflow routes
  {
    path: 'nurse/assign-patients',
    loadComponent: () =>
      import('./nurse-assignment/nurse-assignment')
      .then(m => m.NurseAssignmentComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN', 'INFIRMIER'] }
  },
  {
    path: 'doctor/my-patients-today',
    loadComponent: () =>
      import('./doctor-patients-today/doctor-patients-today')
      .then(m => m.DoctorPatientsTodayComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['DOCTEUR'] }
  },
  {
    path: 'admin/patients-today',
    loadComponent: () =>
      import('./admin-patients-today/admin-patients-today')
      .then(m => m.AdminPatientsTodayComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN'] }
  },

  // Default route
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  },

  // Wildcard route for 404
  {
    path: '**',
    redirectTo: 'home'
  }
];
