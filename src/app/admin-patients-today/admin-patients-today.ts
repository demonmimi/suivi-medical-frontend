import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PatientsService, Patient } from '../patients/patients.service';
import { ToastService } from '../services/toast.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-admin-patients-today',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './admin-patients-today.html',
  styleUrl: './admin-patients-today.css',
})
export class AdminPatientsTodayComponent implements OnInit {
  patients: Patient[] = [];
  filteredPatients: Patient[] = [];
  loading = true;
  selectedDoctor: string = '';
  selectedNurse: string = '';

  constructor(
    private patientsService: PatientsService,
    private toastService: ToastService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadAllPatientsToday();
  }

  loadAllPatientsToday(): void {
    this.loading = true;
    this.patientsService.getAllPatientsToday().subscribe({
      next: (data) => {
        this.patients = data;
        this.filteredPatients = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading patients', err);
        this.toastService.show('Erreur lors du chargement des patients', 'danger');
        this.loading = false;
      }
    });
  }

  filterPatients(): void {
    this.filteredPatients = this.patients.filter(patient => {
      const doctorMatch = !this.selectedDoctor ||
        this.getDoctorName(patient).toLowerCase().includes(this.selectedDoctor.toLowerCase());
      const nurseMatch = !this.selectedNurse ||
        this.getNurseName(patient).toLowerCase().includes(this.selectedNurse.toLowerCase());
      return doctorMatch && nurseMatch;
    });
  }

  getDoctorName(patient: Patient): string {
    if (patient.assignedDoctor) {
      return `${patient.assignedDoctor.nom} ${patient.assignedDoctor.prenom}`;
    }
    return 'Non assigné';
  }

  getNurseName(patient: Patient): string {
    if (patient.assignedNurse) {
      return `${patient.assignedNurse.nom} ${patient.assignedNurse.prenom}`;
    }
    return 'Non assignée';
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

  getUniqueDoctors(): string[] {
    const doctors = new Set<string>();
    this.patients.forEach(p => {
      if (p.assignedDoctor) {
        doctors.add(this.getDoctorName(p));
      }
    });
    return Array.from(doctors).sort();
  }

  getUniqueNurses(): string[] {
    const nurses = new Set<string>();
    this.patients.forEach(p => {
      if (p.assignedNurse) {
        nurses.add(this.getNurseName(p));
      }
    });
    return Array.from(nurses).sort();
  }

  countByDoctor(doctorName: string): number {
    return this.patients.filter(p => this.getDoctorName(p) === doctorName).length;
  }

  countByStatus(status: string): number {
    return this.patients.filter(p => p.statusExamen === status).length;
  }
}
