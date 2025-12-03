import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Patient } from '../patients/patients.service';
import { Employe } from '../employes/employes.service';

export interface DossierPatient {
  id?: number;
  patient: Patient | any;
  medecin?: Employe | any;
  dateConsultation: string;
  diagnostic?: string;
  traitement?: string;
  observations?: string;
  symptomes?: string;
  typeConsultation?: string;
  dateProchainRendezVous?: string;
}

@Injectable({
  providedIn: 'root'
})
export class DossiersService {
  private apiUrl = 'http://localhost:8081/dossiers';

  constructor(private http: HttpClient) {}

  getDossiers(): Observable<DossierPatient[]> {
    return this.http.get<DossierPatient[]>(this.apiUrl);
  }

  getDossier(id: number): Observable<DossierPatient> {
    return this.http.get<DossierPatient>(`${this.apiUrl}/${id}`);
  }

  createDossier(dossier: DossierPatient): Observable<DossierPatient> {
    return this.http.post<DossierPatient>(this.apiUrl, dossier);
  }

  updateDossier(id: number, dossier: DossierPatient): Observable<DossierPatient> {
    return this.http.put<DossierPatient>(`${this.apiUrl}/${id}`, dossier);
  }

  deleteDossier(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getDossiersByPatient(patientId: number): Observable<DossierPatient[]> {
    return this.http.get<DossierPatient[]>(`${this.apiUrl}/patient/${patientId}`);
  }

  getDossiersByMedecin(medecinId: number): Observable<DossierPatient[]> {
    return this.http.get<DossierPatient[]>(`${this.apiUrl}/medecin/${medecinId}`);
  }
}
