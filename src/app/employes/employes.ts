import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal, NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { EmployesService, Employe } from './employes.service';
import { DepartementsService, Departement } from '../departements/departements.service';
import { ToastService } from '../services/toast.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-employes',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgbModalModule],
  templateUrl: './employes.html',
  styleUrl: './employes.css',
})
export class EmployesComponent implements OnInit {
  employes: Employe[] = [];
  departements: Departement[] = [];
  employeForm: FormGroup;
  isEditing = false;
  editingId: number | null = null;
  deletingId: number | null = null;

  constructor(
    private employesService: EmployesService,
    private departementsService: DepartementsService,
    private fb: FormBuilder,
    private modalService: NgbModal,
    private toastService: ToastService,
    public authService: AuthService
  ) {
    this.employeForm = this.fb.group({
      nom: ['', Validators.required],
      prenom: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      poste: ['', Validators.required],
      salaire: [0, Validators.required],
      departement: [null, Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadEmployes();
    this.loadDepartements();
  }

  loadEmployes(): void {
    this.employesService.getEmployes().subscribe({
      next: (data) => this.employes = data,
      error: (err) => console.error('Error loading employes', err)
    });
  }

  loadDepartements(): void {
    this.departementsService.getDepartements().subscribe({
      next: (data) => this.departements = data,
      error: (err) => console.error('Error loading departements', err)
    });
  }

  openModal(content: any, employe?: Employe): void {
    if (employe) {
      this.isEditing = true;
      this.editingId = employe.id!;
      this.employeForm.patchValue({
        ...employe,
        departement: employe.departement?.id
      });
    } else {
      this.isEditing = false;
      this.editingId = null;
      this.employeForm.reset();
    }
    this.modalService.open(content, { centered: true, backdrop: 'static', keyboard: false });
  }

  saveEmploye(): void {
    if (this.employeForm.valid) {
      const formValue = this.employeForm.value;
      const selectedDepartement = this.departements.find(d => d.id === formValue.departement);
      const employe: Employe = {
        ...formValue,
        departement: selectedDepartement
      };
      if (this.isEditing && this.editingId) {
        employe.id = this.editingId;
        this.employesService.updateEmploye(this.editingId, employe).subscribe({
          next: () => {
            this.loadEmployes();
            this.modalService.dismissAll();
            this.toastService.show('Employé modifié avec succès', 'success');
          },
          error: (err) => {
            console.error('Error updating employe', err);
            this.toastService.show(err.error?.message || 'Erreur lors de la modification', 'danger');
          }
        });
      } else {
        this.employesService.createEmploye(employe).subscribe({
          next: () => {
            this.loadEmployes();
            this.modalService.dismissAll();
            this.toastService.show('Employé créé avec succès', 'success');
          },
          error: (err) => {
            console.error('Error creating employe', err);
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
      this.employesService.deleteEmploye(this.deletingId).subscribe({
        next: () => {
          this.loadEmployes();
          this.modalService.dismissAll();
          this.deletingId = null;
          this.toastService.show('Employé supprimé avec succès', 'success');
        },
        error: (err) => {
          console.error('Error deleting employe', err);
          this.toastService.show(err.error?.message || 'Erreur lors de la suppression', 'danger');
        }
      });
    }
  }

  getDepartementName(employe: Employe): string {
    return employe.departement ? employe.departement.nom : 'Inconnu';
  }
}
