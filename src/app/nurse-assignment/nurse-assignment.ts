import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal, NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { PatientsService, Patient } from '../patients/patients.service';
import { EmployesService, Employe } from '../employes/employes.service';
import { ToastService } from '../services/toast.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-nurse-assignment',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgbModalModule],
  templateUrl: './nurse-assignment.html',
  styleUrl: './nurse-assignment.css',
})
export class NurseAssignmentComponent implements OnInit {
  patients: Patient[] = [];
  doctors: Employe[] = [];
  assignmentForm: FormGroup;
  selectedPatient: Patient | null = null;
  currentNurseId: number = 0;

  constructor(
    private patientsService: PatientsService,
    private employesService: EmployesService,
    private fb: FormBuilder,
    private modalService: NgbModal,
    private toastService: ToastService,
    public authService: AuthService
  ) {
    this.assignmentForm = this.fb.group({
      patientId: ['', Validators.required],
      doctorId: ['', Validators.required],
      dateExamen: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadPatients();
    this.loadDoctors();
    // In real app, get nurse ID from backend based on logged-in user
    this.currentNurseId = 1; // Placeholder
  }

  loadPatients(): void {
    this.patientsService.getPatients().subscribe({
      next: (data) => {
        this.patients = data;
      },
      error: (err) => console.error('Error loading patients', err)
    });
  }

  loadDoctors(): void {
    this.employesService.getEmployes().subscribe({
      next: (data) => {
        // Filter only doctors (poste contains "Médecin" or "Docteur")
        this.doctors = data.filter(emp =>
          emp.poste && (emp.poste.toLowerCase().includes('médecin') || emp.poste.toLowerCase().includes('docteur'))
        );
      },
      error: (err) => console.error('Error loading doctors', err)
    });
  }

  openAssignModal(content: any, patient: Patient): void {
    this.selectedPatient = patient;
    this.assignmentForm.patchValue({
      patientId: patient.id,
      doctorId: patient.assignedDoctor?.id || '',
      dateExamen: patient.dateExamen || this.getTodayDate()
    });
    this.modalService.open(content, { centered: true, backdrop: 'static', keyboard: false });
  }

  assignPatient(): void {
    if (this.assignmentForm.valid) {
      const formValue = this.assignmentForm.value;

      this.patientsService.assignPatientToDoctor(
        formValue.patientId,
        formValue.doctorId,
        this.currentNurseId,
        formValue.dateExamen
      ).subscribe({
        next: () => {
          this.loadPatients();
          this.modalService.dismissAll();
          this.toastService.show('Patient assigné au médecin avec succès', 'success');
        },
        error: (err) => {
          console.error('Error assigning patient', err);
          this.toastService.show(err.error?.message || 'Erreur lors de l\'assignation', 'danger');
        }
      });
    }
  }

  getTodayDate(): string {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }

  getDoctorName(patient: Patient): string {
    if (patient.assignedDoctor) {
      return `${patient.assignedDoctor.nom} ${patient.assignedDoctor.prenom}`;
    }
    return 'Non assigné';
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
}
