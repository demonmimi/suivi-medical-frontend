import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Departement } from '../departements/departements.service';
import { Employe } from '../employes/employes.service';

export interface Projet {
  id?: number;
  titre: string;
  description: string;
  dateDebut?: string;
  dateFin?: string;
  statut?: string;
  departement: any; // can be null or object
}

@Injectable({
  providedIn: 'root'
})
export class ProjetsService {
  private apiUrl = 'http://localhost:8081/projets';

  constructor(private http: HttpClient) {}

  getProjets(): Observable<Projet[]> {
    return this.http.get<Projet[]>(this.apiUrl);
  }

  getProjet(id: number): Observable<Projet> {
    return this.http.get<Projet>(`${this.apiUrl}/${id}`);
  }

  createProjet(projet: Projet): Observable<Projet> {
    return this.http.post<Projet>(this.apiUrl, projet);
  }

  updateProjet(id: number, projet: Projet): Observable<Projet> {
    return this.http.put<Projet>(`${this.apiUrl}/${id}`, projet);
  }

  deleteProjet(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  assignEmployeToProjet(employeId: number, projetId: number): Observable<void> {
    return this.http.post<void>(`http://localhost:8081/employe-projet/assign?employeId=${employeId}&projetId=${projetId}`, {});
  }

  removeEmployeFromProjet(employeId: number, projetId: number): Observable<void> {
    return this.http.post<void>(`http://localhost:8081/employe-projet/remove?employeId=${employeId}&projetId=${projetId}`, {});
  }

  getEmployesByProjet(projetId: number): Observable<Employe[]> {
    return this.http.get<Employe[]>(`http://localhost:8081/employe-projet/projet/${projetId}/employes`);
  }
}
