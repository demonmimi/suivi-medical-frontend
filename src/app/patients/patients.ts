import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NgbModal, NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { PatientsService, Patient } from './patients.service';
import { ToastService } from '../services/toast.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgbModalModule, FormsModule, RouterLink],
  templateUrl: './patients.html',
  styleUrl: './patients.css',
})
export class PatientsComponent implements OnInit {
  patients: Patient[] = [];
  filteredPatients: Patient[] = [];
  keyword: string = '';
  patientForm: FormGroup;
  isEditing = false;
  editingId: number | null = null;
  deletingId: number | null = null;

  constructor(
    private patientsService: PatientsService,
    private fb: FormBuilder,
    private modalService: NgbModal,
    private toastService: ToastService,
    public authService: AuthService
  ) {
    this.patientForm = this.fb.group({
      nom: ['', Validators.required],
      prenom: ['', Validators.required],
      dateNaissance: [''],
      sexe: [''],
      telephone: [''],
      adresse: [''],
      email: ['', Validators.email],
      numeroSecuriteSociale: ['']
    });
  }

  ngOnInit(): void {
    this.loadPatients();
  }

  loadPatients(): void {
    this.patientsService.getPatients().subscribe({
      next: (data) => {
        this.patients = data;
        this.filteredPatients = data;
      },
      error: (err) => console.error('Error loading patients', err)
    });
  }

  filterPatients(): void {
    if (!this.keyword.trim()) {
      this.filteredPatients = this.patients;
    } else {
      this.filteredPatients = this.patients.filter(patient =>
        patient.nom.toLowerCase().includes(this.keyword.toLowerCase()) ||
        patient.prenom.toLowerCase().includes(this.keyword.toLowerCase()) ||
        patient.email?.toLowerCase().includes(this.keyword.toLowerCase())
      );
    }
  }

  openModal(content: any, patient?: Patient): void {
    if (patient) {
      this.isEditing = true;
      this.editingId = patient.id!;
      this.patientForm.patchValue(patient);
    } else {
      this.isEditing = false;
      this.editingId = null;
      this.patientForm.reset();
    }
    this.modalService.open(content, { centered: true, backdrop: 'static', keyboard: false, size: 'lg' });
  }

  savePatient(): void {
    if (this.patientForm.valid) {
      const patient: Patient = this.patientForm.value;
      if (this.isEditing && this.editingId) {
        this.patientsService.updatePatient(this.editingId, patient).subscribe({
          next: () => {
            this.loadPatients();
            this.modalService.dismissAll();
            this.toastService.show('Patient modifié avec succès', 'success');
          },
          error: (err) => {
            console.error('Error updating patient', err);
            this.toastService.show(err.error?.message || 'Erreur lors de la modification', 'danger');
          }
        });
      } else {
        this.patientsService.createPatient(patient).subscribe({
          next: () => {
            this.loadPatients();
            this.modalService.dismissAll();
            this.toastService.show('Patient ajouté avec succès', 'success');
          },
          error: (err) => {
            console.error('Error creating patient', err);
            this.toastService.show(err.error?.message || 'Erreur lors de la création', 'danger');
          }
        });
      }
    }
  }

  openDeleteModal(content: any, id: number): void {
    this.deletingId = id;
    this.modalService.open(content, { centered: true, backdrop: 'static', keyboard: false });
  }

  confirmDelete(): void {
    if (this.deletingId) {
      this.patientsService.deletePatient(this.deletingId).subscribe({
        next: () => {
          this.loadPatients();
          this.modalService.dismissAll();
          this.toastService.show('Patient supprimé avec succès', 'success');
          this.deletingId = null;
        },
        error: (err) => {
          console.error('Error deleting patient', err);
          this.toastService.show(err.error?.message || 'Erreur lors de la suppression', 'danger');
        }
      });
    }
  }
}
