import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Patient {
  id?: number;
  nom: string;
  prenom: string;
  dateNaissance?: string;
  sexe?: string;
  telephone?: string;
  adresse?: string;
  email?: string;
  numeroSecuriteSociale?: string;
  // New fields for examination workflow
  assignedDoctor?: { id: number; nom: string; prenom: string; poste?: string };
  assignedNurse?: { id: number; nom: string; prenom: string; poste?: string };
  dateExamen?: string;
  statusExamen?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PatientsService {
  private apiUrl = 'http://localhost:8081/patients';

  constructor(private http: HttpClient) {}

  getPatients(): Observable<Patient[]> {
    return this.http.get<Patient[]>(this.apiUrl);
  }

  getPatient(id: number): Observable<Patient> {
    return this.http.get<Patient>(`${this.apiUrl}/${id}`);
  }

  createPatient(patient: Patient): Observable<Patient> {
    return this.http.post<Patient>(this.apiUrl, patient);
  }

  updatePatient(id: number, patient: Patient): Observable<Patient> {
    return this.http.put<Patient>(`${this.apiUrl}/${id}`, patient);
  }

  deletePatient(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  searchPatients(query: string): Observable<Patient[]> {
    return this.http.get<Patient[]>(`${this.apiUrl}/search?query=${query}`);
  }

  getPatientsByProjet(projetId: number): Observable<Patient[]> {
    return this.http.get<Patient[]>(`${this.apiUrl}/projet/${projetId}`);
  }

  // Methods for examination workflow
  assignPatientToDoctor(patientId: number, doctorId: number, nurseId: number, dateExamen: string): Observable<Patient> {
    return this.http.post<Patient>(`${this.apiUrl}/${patientId}/assign`, {
      doctorId,
      nurseId,
      dateExamen
    });
  }

  getMyPatientsToday(doctorId: number): Observable<Patient[]> {
    return this.http.get<Patient[]>(`${this.apiUrl}/my-patients-today?doctorId=${doctorId}`);
  }

  getAllPatientsToday(): Observable<Patient[]> {
    return this.http.get<Patient[]>(`${this.apiUrl}/all-patients-today`);
  }

  updateExaminationStatus(patientId: number, status: string): Observable<Patient> {
    return this.http.put<Patient>(`${this.apiUrl}/${patientId}/status`, { status });
  }
}
