import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { NgbModal, NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { ActivatedRoute, Router } from '@angular/router';
import { DossiersService, DossierPatient } from './dossiers.service';
import { PatientsService, Patient } from '../patients/patients.service';
import { EmployesService, Employe } from '../employes/employes.service';
import { ToastService } from '../services/toast.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-dossiers',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgbModalModule, FormsModule],
  templateUrl: './dossiers.html',
  styleUrl: './dossiers.css',
})
export class DossiersComponent implements OnInit {
  dossiers: DossierPatient[] = [];
  filteredDossiers: DossierPatient[] = [];
  patients: Patient[] = [];
  employes: Employe[] = [];
  keyword: string = '';
  dossierForm: FormGroup;
  isEditing = false;
  editingId: number | null = null;
  deletingId: number | null = null;
  patientId: number | null = null;
  selectedPatient: Patient | null = null;

  constructor(
    private dossiersService: DossiersService,
    private patientsService: PatientsService,
    private employesService: EmployesService,
    private fb: FormBuilder,
    private modalService: NgbModal,
    private toastService: ToastService,
    private route: ActivatedRoute,
    private router: Router,
    public authService: AuthService
  ) {
    this.dossierForm = this.fb.group({
      patient: [null, Validators.required],
      medecin: [null],
      dateConsultation: ['', Validators.required],
      diagnostic: [''],
      traitement: [''],
      observations: [''],
      symptomes: [''],
      typeConsultation: [''],
      dateProchainRendezVous: ['']
    });
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      if (params['patientId']) {
        this.patientId = +params['patientId'];
        this.loadDossiersByPatient(this.patientId);
        this.loadPatientInfo(this.patientId);
      } else {
        this.loadDossiers();
      }
    });

    this.loadPatients();
    this.loadEmployes();
  }

  loadDossiers(): void {
    this.dossiersService.getDossiers().subscribe({
      next: (data) => {
        this.dossiers = data;
        this.filteredDossiers = data;
      },
      error: (err) => console.error('Error loading dossiers', err)
    });
  }

  loadDossiersByPatient(patientId: number): void {
    this.dossiersService.getDossiersByPatient(patientId).subscribe({
      next: (data) => {
        this.dossiers = data;
        this.filteredDossiers = data;
      },
      error: (err) => console.error('Error loading dossiers', err)
    });
  }

  loadPatientInfo(patientId: number): void {
    this.patientsService.getPatient(patientId).subscribe({
      next: (patient) => {
        this.selectedPatient = patient;
      },
      error: (err) => console.error('Error loading patient', err)
    });
  }

  loadPatients(): void {
    this.patientsService.getPatients().subscribe({
      next: (data) => {
        this.patients = data;
      },
      error: (err) => console.error('Error loading patients', err)
    });
  }

  loadEmployes(): void {
    this.employesService.getEmployes().subscribe({
      next: (data) => {
        this.employes = data;
      },
      error: (err) => console.error('Error loading employes', err)
    });
  }

  filterDossiers(): void {
    if (!this.keyword.trim()) {
      this.filteredDossiers = this.dossiers;
    } else {
      this.filteredDossiers = this.dossiers.filter(dossier =>
        dossier.diagnostic?.toLowerCase().includes(this.keyword.toLowerCase()) ||
        dossier.typeConsultation?.toLowerCase().includes(this.keyword.toLowerCase())
      );
    }
  }

  openModal(content: any, dossier?: DossierPatient): void {
    if (dossier) {
      this.isEditing = true;
      this.editingId = dossier.id!;
      this.dossierForm.patchValue({
        patient: dossier.patient?.id || null,
        medecin: dossier.medecin?.id || null,
        dateConsultation: dossier.dateConsultation ? dossier.dateConsultation.substring(0, 16) : '',
        diagnostic: dossier.diagnostic,
        traitement: dossier.traitement,
        observations: dossier.observations,
        symptomes: dossier.symptomes,
        typeConsultation: dossier.typeConsultation,
        dateProchainRendezVous: dossier.dateProchainRendezVous
      });
    } else {
      this.isEditing = false;
      this.editingId = null;
      this.dossierForm.reset();
      if (this.patientId) {
        this.dossierForm.patchValue({ patient: this.patientId });
      }
    }
    this.modalService.open(content, { centered: true, backdrop: 'static', keyboard: false, size: 'lg' });
  }

  saveDossier(): void {
    if (this.dossierForm.valid) {
      const formValue = this.dossierForm.value;
      const dossier: DossierPatient = {
        patient: { id: formValue.patient },
        medecin: formValue.medecin ? { id: formValue.medecin } : null,
        dateConsultation: formValue.dateConsultation,
        diagnostic: formValue.diagnostic,
        traitement: formValue.traitement,
        observations: formValue.observations,
        symptomes: formValue.symptomes,
        typeConsultation: formValue.typeConsultation,
        dateProchainRendezVous: formValue.dateProchainRendezVous
      };

      if (this.isEditing && this.editingId) {
        this.dossiersService.updateDossier(this.editingId, dossier).subscribe({
          next: () => {
            this.reloadDossiers();
            this.modalService.dismissAll();
            this.toastService.show('Dossier modifié avec succès', 'success');
          },
          error: (err) => {
            console.error('Error updating dossier', err);
            this.toastService.show(err.error?.message || 'Erreur lors de la modification', 'danger');
          }
        });
      } else {
        this.dossiersService.createDossier(dossier).subscribe({
          next: () => {
            this.reloadDossiers();
            this.modalService.dismissAll();
            this.toastService.show('Dossier créé avec succès', 'success');
          },
          error: (err) => {
            console.error('Error creating dossier', err);
            this.toastService.show(err.error?.message || 'Erreur lors de la création', 'danger');
          }
        });
      }
    }
  }

  reloadDossiers(): void {
    if (this.patientId) {
      this.loadDossiersByPatient(this.patientId);
    } else {
      this.loadDossiers();
    }
  }

  openDeleteModal(content: any, id: number): void {
    this.deletingId = id;
    this.modalService.open(content, { centered: true, backdrop: 'static', keyboard: false });
  }

  confirmDelete(): void {
    if (this.deletingId) {
      this.dossiersService.deleteDossier(this.deletingId).subscribe({
        next: () => {
          this.reloadDossiers();
          this.modalService.dismissAll();
          this.toastService.show('Dossier supprimé avec succès', 'success');
          this.deletingId = null;
        },
        error: (err) => {
          console.error('Error deleting dossier', err);
          this.toastService.show(err.error?.message || 'Erreur lors de la suppression', 'danger');
        }
      });
    }
  }

  goBackToPatients(): void {
    this.router.navigate(['/patients']);
  }
}
