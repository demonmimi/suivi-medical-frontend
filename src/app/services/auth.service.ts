import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  username: string;
  roles: Array<{ authority: string }>;
}

export type UserRole = 'ADMIN' | 'RESPONSABLE_PROJET' | 'DOCTEUR' | 'INFIRMIER';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:8081/auth';
  private tokenKey = 'auth_token';
  private usernameKey = 'auth_username';
  private roleKey = 'auth_role';

  private currentUserSubject = new BehaviorSubject<string | null>(this.getUsername());
  private currentRoleSubject = new BehaviorSubject<UserRole | null>(this.getRole());

  public currentUser$ = this.currentUserSubject.asObservable();
  public currentRole$ = this.currentRoleSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {}

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap(response => {
        this.setToken(response.token);
        this.setUsername(response.username);

        // Extract role from authorities array
        if (response.roles && response.roles.length > 0) {
          const roleString = response.roles[0].authority;
          const role = roleString.replace('ROLE_', '') as UserRole;
          this.setRole(role);
          this.currentRoleSubject.next(role);
        }

        this.currentUserSubject.next(response.username);
      })
    );
  }

  register(userData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, userData);
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.usernameKey);
    localStorage.removeItem(this.roleKey);
    this.currentUserSubject.next(null);
    this.currentRoleSubject.next(null);
    this.router.navigate(['/login']);
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;

    // Check if token is expired
    try {
      const payload = this.decodeToken(token);
      const exp = payload.exp * 1000; // Convert to milliseconds
      return Date.now() < exp;
    } catch (e) {
      return false;
    }
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  getUsername(): string | null {
    return localStorage.getItem(this.usernameKey);
  }

  getRole(): UserRole | null {
    const role = localStorage.getItem(this.roleKey);
    return role as UserRole | null;
  }

  hasRole(roles: UserRole[]): boolean {
    const userRole = this.getRole();
    return userRole ? roles.includes(userRole) : false;
  }

  isAdmin(): boolean {
    return this.getRole() === 'ADMIN';
  }

  isResponsableProjet(): boolean {
    return this.getRole() === 'RESPONSABLE_PROJET';
  }

  isDocteur(): boolean {
    return this.getRole() === 'DOCTEUR';
  }

  isInfirmier(): boolean {
    return this.getRole() === 'INFIRMIER';
  }

  // Alias methods for clarity
  isDoctor(): boolean {
    return this.isDocteur();
  }

  isNurse(): boolean {
    return this.isInfirmier();
  }

  // Departements permissions
  canManageDepartements(): boolean {
    return this.isAdmin();
  }

  canViewDepartements(): boolean {
    // Only ADMIN can view/manage departements
    return this.isAdmin();
  }

  canManageEmployes(): boolean {
    return this.isAdmin();
  }

  canViewEmployes(): boolean {
    // Only ADMIN can view/manage employes
    return this.isAdmin();
  }

  canManageProjets(): boolean {
    return this.isAdmin() || this.isResponsableProjet();
  }

  canViewProjets(): boolean {
    // ADMIN, RESPONSABLE_PROJET, DOCTEUR, INFIRMIER can view projects
    return this.isAdmin() || this.isResponsableProjet() || this.isDocteur() || this.isInfirmier();
  }

  canAssignEmployesToProjets(): boolean {
    return this.isAdmin() || this.isResponsableProjet();
  }

  canManagePatients(): boolean {
    return this.isAdmin();
  }

  canViewPatients(): boolean {
    // Only ADMIN, DOCTEUR, INFIRMIER can view patients (RESPONSABLE_PROJET cannot)
    return this.isAdmin() || this.isDocteur() || this.isInfirmier();
  }

  canManageDossiers(): boolean {
    return this.isAdmin() || this.isDocteur() || this.isInfirmier();
  }

  canUpdateDossiers(): boolean {
    return this.isAdmin() || this.isDocteur() || this.isInfirmier();
  }

  canViewDossiers(): boolean {
    // ADMIN, RESPONSABLE_PROJET, DOCTEUR, INFIRMIER can view dossiers
    return this.isAdmin() || this.isResponsableProjet() || this.isDocteur() || this.isInfirmier();
  }

  // Examination workflow permissions
  canAssignPatientsToDoctor(): boolean {
    // Only INFIRMIER and ADMIN can assign patients to doctors
    return this.isInfirmier() || this.isAdmin();
  }

  canViewMyPatientsToday(): boolean {
    // Only DOCTEUR can view their assigned patients for today
    return this.isDocteur();
  }

  canViewAllPatientsToday(): boolean {
    // Only ADMIN can view global list of all patients to examine today
    return this.isAdmin();
  }

  private setToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
  }

  private setUsername(username: string): void {
    localStorage.setItem(this.usernameKey, username);
  }

  private setRole(role: UserRole): void {
    localStorage.setItem(this.roleKey, role);
  }

  private decodeToken(token: string): any {
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new Error('Invalid token format');
    }
    const payload = parts[1];
    const decoded = atob(payload);
    return JSON.parse(decoded);
  }
}
