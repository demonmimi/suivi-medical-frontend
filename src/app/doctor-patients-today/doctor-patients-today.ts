import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PatientsService, Patient } from '../patients/patients.service';
import { ToastService } from '../services/toast.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-doctor-patients-today',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './doctor-patients-today.html',
  styleUrl: './doctor-patients-today.css',
})
export class DoctorPatientsTodayComponent implements OnInit {
  patients: Patient[] = [];
  loading = true;
  currentDoctorId: number = 0;

  constructor(
    private patientsService: PatientsService,
    private toastService: ToastService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    // In real app, get doctor ID from backend based on logged-in user
    // For now, using placeholder
    this.currentDoctorId = 1; // This should come from AuthService or user profile
    this.loadMyPatientsToday();
  }

  loadMyPatientsToday(): void {
    this.loading = true;
    this.patientsService.getMyPatientsToday(this.currentDoctorId).subscribe({
      next: (data) => {
        this.patients = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading patients', err);
        this.toastService.show('Erreur lors du chargement des patients', 'danger');
        this.loading = false;
      }
    });
  }

  markAsExamined(patientId: number): void {
    this.patientsService.updateExaminationStatus(patientId, 'EXAMINE').subscribe({
      next: () => {
        this.toastService.show('Patient marqué comme examiné', 'success');
        this.loadMyPatientsToday();
      },
      error: (err) => {
        console.error('Error updating status', err);
        this.toastService.show('Erreur lors de la mise à jour', 'danger');
      }
    });
  }

  getStatusBadgeClass(status: string | undefined): string {
    if (!status) return 'bg-secondary';
    switch (status) {
      case 'EN_ATTENTE': return 'bg-warning text-dark';
      case 'EXAMINE': return 'bg-success';
      case 'ANNULE': return 'bg-danger';
      default: return 'bg-secondary';
    }
  }

  getStatusLabel(status: string | undefined): string {
    if (!status) return 'Non défini';
    switch (status) {
      case 'EN_ATTENTE': return 'En attente';
      case 'EXAMINE': return 'Examiné';
      case 'ANNULE': return 'Annulé';
      default: return status;
    }
  }

  calculateAge(dateNaissance: string | undefined): number {
    if (!dateNaissance) return 0;
    const today = new Date();
    const birthDate = new Date(dateNaissance);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  }
}
