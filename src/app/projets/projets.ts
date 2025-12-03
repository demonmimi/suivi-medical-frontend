import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NgbModal, NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { ProjetsService, Projet } from './projets.service';
import { DepartementsService, Departement } from '../departements/departements.service';
import { EmployesService, Employe } from '../employes/employes.service';
import { ToastService } from '../services/toast.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-projets',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgbModalModule, RouterLink],
  templateUrl: './projets.html',
  styleUrl: './projets.css',
})
export class ProjetsComponent implements OnInit {
  projets: Projet[] = [];
  departements: Departement[] = [];
  employes: Employe[] = [];
  projetEmployes: { [projetId: number]: Employe[] } = {};
  projetForm: FormGroup;
  isEditing = false;
  editingId: number | null = null;
  deletingId: number | null = null;
  removingEmploye: { projetId: number, employeId: number } | null = null;

  constructor(
    private projetsService: ProjetsService,
    private departementsService: DepartementsService,
    private employesService: EmployesService,
    private fb: FormBuilder,
    private modalService: NgbModal,
    private toastService: ToastService,
    public authService: AuthService
  ) {
    this.projetForm = this.fb.group({
      titre: ['', Validators.required],
      description: ['', Validators.required],
      departement: [null, Validators.required],
      dateDebut: [''],
      dateFin: [''],
      statut: ['En cours']
    });
  }

  ngOnInit(): void {
    this.loadProjets();
    this.loadDepartements();
    this.loadEmployes();
  }

  loadProjets(): void {
    this.projetsService.getProjets().subscribe({
      next: (data) => {
        this.projets = data;
        // Load employees for each project
        this.projets.forEach(projet => {
          if (projet.id) {
            this.loadEmployesForProjet(projet.id);
          }
        });
      },
      error: (err) => console.error('Error loading projets', err)
    });
  }

  loadDepartements(): void {
    this.departementsService.getDepartements().subscribe({
      next: (data) => this.departements = data,
      error: (err) => console.error('Error loading departements', err)
    });
  }

  loadEmployes(): void {
    this.employesService.getEmployes().subscribe({
      next: (data) => this.employes = data,
      error: (err) => console.error('Error loading employes', err)
    });
  }

  loadEmployesForProjet(projetId: number): void {
    this.projetsService.getEmployesByProjet(projetId).subscribe({
      next: (data) => this.projetEmployes[projetId] = data,
      error: (err) => console.error('Error loading employes for projet', err)
    });
  }

  openModal(content: any, projet?: Projet): void {
    if (projet) {
      this.isEditing = true;
      this.editingId = projet.id!;
      this.projetForm.patchValue({
        titre: projet.titre,
        description: projet.description,
        departement: projet.departement ? projet.departement.id : null,
        dateDebut: projet.dateDebut || '',
        dateFin: projet.dateFin || '',
        statut: projet.statut || 'En cours'
      });
    } else {
      this.isEditing = false;
      this.editingId = null;
      this.projetForm.reset();
    }
    this.modalService.open(content, { centered: true, backdrop: 'static', keyboard: false });
  }

  saveProjet(): void {
    if (this.projetForm.valid) {
      const formValue = this.projetForm.value;
      const selectedDepartement = this.departements.find(d => d.id === formValue.departement);

      if (!selectedDepartement) {
        alert('Département sélectionné invalide');
        return;
      }

      const projet: any = {
        titre: formValue.titre,
        description: formValue.description,
        departement: selectedDepartement,
        dateDebut: formValue.dateDebut || new Date().toISOString(),
        dateFin: formValue.dateFin || null,
        statut: formValue.statut
      };
      if (this.isEditing && this.editingId) {
        projet.id = this.editingId;
        this.projetsService.updateProjet(this.editingId, projet).subscribe({
          next: () => {
            this.loadProjets();
            this.modalService.dismissAll();
            this.toastService.show('Projet modifié avec succès', 'success');
          },
          error: (err) => {
            console.error('Error updating projet', err);
            this.toastService.show(err.error?.message || 'Erreur lors de la modification', 'danger');
          }
        });
      } else {
        this.projetsService.createProjet(projet).subscribe({
          next: (createdProjet) => {
            this.loadProjets();
            this.modalService.dismissAll();
            this.toastService.show('Projet créé avec succès', 'success');
          },
          error: (err) => {
            console.error('Error creating projet', err);
            this.toastService.show(err.error?.message || 'Erreur lors de la création', 'danger');
          }
        });
      }
    }
  }

  assignEmployeToProjet(projetId: number, employeId: number): void {
    const employe = this.employes.find(e => e.id === employeId);
    if (!employe) {
      console.error('Employee not found:', employeId);
      alert('Employé non trouvé');
      return;
    }

    console.log('Calling backend to assign employee', employeId, 'to project', projetId);
    this.projetsService.assignEmployeToProjet(employeId, projetId).subscribe({
      next: () => {
        console.log('Successfully assigned employee to project');
        // Add to local list immediately for better UX
        if (!this.projetEmployes[projetId]) {
          this.projetEmployes[projetId] = [];
        }
        if (!this.projetEmployes[projetId].find(e => e.id === employeId)) {
          this.projetEmployes[projetId].push(employe);
        }
        // Still reload to ensure consistency
        this.loadEmployesForProjet(projetId);
        this.toastService.show('Employé assigné au projet avec succès', 'success');
      },
      error: (err) => {
        console.error('Error assigning employe:', err);
        const errorMsg = err.error?.message || err.statusText || err.message || 'Erreur inconnue';
        this.toastService.show('Erreur lors de l\'assignation: ' + errorMsg, 'danger');
      }
    });
  }

  onEmployeSelect(event: any, selectElement: HTMLSelectElement): void {
    // Just for tracking selection
  }

  assignSelectedEmploye(projetId: number, selectElement: HTMLSelectElement): void {
    const employeId = +selectElement.value;
    console.log('Selected employeId:', employeId, 'for projetId:', projetId);
    if (employeId && !isNaN(employeId)) {
      this.assignEmployeToProjet(projetId, employeId);
      setTimeout(() => {
        selectElement.value = ''; // reset select after assignment
      }, 100);
    } else {
      alert('Veuillez sélectionner un employé');
    }
  }

  getUnassignedEmployes(projetId: number): Employe[] {
    const assignedIds = this.projetEmployes[projetId]?.map(e => e.id) || [];
    return this.employes.filter(emp => !assignedIds.includes(emp.id));
  }

  openRemoveEmployeModal(content: any, projetId: number, employeId: number): void {
    this.removingEmploye = { projetId, employeId };
    this.modalService.open(content, { centered: true, backdrop: 'static', keyboard: false });
  }

  confirmRemoveEmploye(): void {
    if (this.removingEmploye) {
      const { projetId, employeId } = this.removingEmploye;
      this.projetsService.removeEmployeFromProjet(employeId, projetId).subscribe({
        next: () => {
          // Remove from local list immediately
          if (this.projetEmployes[projetId]) {
            this.projetEmployes[projetId] = this.projetEmployes[projetId].filter(e => e.id !== employeId);
          }
          // Still reload to ensure consistency
          this.loadEmployesForProjet(projetId);
          this.modalService.dismissAll();
          this.removingEmploye = null;
          this.toastService.show('Employé retiré du projet avec succès', 'success');
        },
        error: (err) => {
          console.error('Error removing employe', err);
          this.toastService.show(err.error?.message || 'Erreur lors du retrait', 'danger');
        }
      });
    }
  }

  openDeleteModal(content: any, id: number): void {
    this.deletingId = id;
    this.modalService.open(content, { centered: true, backdrop: 'static', keyboard: false });
  }

  confirmDelete(): void {
    if (this.deletingId) {
      this.projetsService.deleteProjet(this.deletingId).subscribe({
        next: () => {
          this.loadProjets();
          delete this.projetEmployes[this.deletingId!];
          this.modalService.dismissAll();
          this.deletingId = null;
          this.toastService.show('Projet supprimé avec succès', 'success');
        },
        error: (err) => {
          console.error('Error deleting projet', err);
          this.toastService.show(err.error?.message || 'Erreur lors de la suppression', 'danger');
        }
      });
    }
  }
}
