import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { NgbModal, NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { DepartementsService, Departement } from './departements.service';
import { ToastService } from '../services/toast.service';
import { ProjetsService, Projet } from '../projets/projets.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-departements',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgbModalModule, FormsModule],
  templateUrl: './departements.html',
  styleUrl: './departements.css',
})
export class DepartementsComponent implements OnInit {
  departements: Departement[] = [];
  filteredDepartements: Departement[] = [];
  keyword: string = '';
  departementForm: FormGroup;
  isEditing = false;
  editingId: number | null = null;
  deletingId: number | null = null;
  projets: Projet[] = [];

  constructor(
    private departementsService: DepartementsService,
    private projetsService: ProjetsService,
    private fb: FormBuilder,
    private modalService: NgbModal,
    private toastService: ToastService,
    public authService: AuthService
  ) {
    this.departementForm = this.fb.group({
      nom: ['', Validators.required],
      description: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadDepartements();
  }

  loadDepartements(): void {
    this.departementsService.getDepartements().subscribe({
      next: (data) => {
        this.departements = data;
        this.filteredDepartements = data;
      },
      error: (err) => console.error('Error loading departements', err)
    });
  }

  filterDepartements(): void {
    if (!this.keyword.trim()) {
      this.filteredDepartements = this.departements;
    } else {
      this.filteredDepartements = this.departements.filter(dep =>
        dep.nom.toLowerCase().includes(this.keyword.toLowerCase()) ||
        dep.description?.toLowerCase().includes(this.keyword.toLowerCase())
      );
    }
  }

  openModal(content: any, departement?: Departement): void {
    if (departement) {
      this.isEditing = true;
      this.editingId = departement.id!;
      this.departementForm.patchValue(departement);
    } else {
      this.isEditing = false;
      this.editingId = null;
      this.departementForm.reset();
    }
    this.modalService.open(content, { centered: true, backdrop: 'static', keyboard: false });
  }

  saveDepartement(): void {
    if (this.departementForm.valid) {
      const departement: Departement = this.departementForm.value;
      if (this.isEditing && this.editingId) {
        this.departementsService.updateDepartement(this.editingId, departement).subscribe({
          next: () => {
            this.loadDepartements();
            this.modalService.dismissAll();
            this.toastService.show('Département modifié avec succès', 'success');
          },
          error: (err) => {
            console.error('Error updating departement', err);
            this.toastService.show(err.error?.message || 'Erreur lors de la modification', 'danger');
          }
        });
      } else {
        this.departementsService.createDepartement(departement).subscribe({
          next: () => {
            this.loadDepartements();
            this.modalService.dismissAll();
            this.toastService.show('Département ajouté avec succès', 'success');
          },
          error: (err) => {
            console.error('Error creating departement', err);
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
      this.departementsService.deleteDepartement(this.deletingId).subscribe({
        next: () => {
          this.loadDepartements();
          this.modalService.dismissAll();
          this.toastService.show('Département supprimé avec succès', 'success');
          this.deletingId = null;
        },
        error: (err) => {
          console.error('Error deleting departement', err);
          this.toastService.show(err.error?.message || 'Erreur lors de la suppression', 'danger');
        }
      });
    }
  }

  openListingProjetsModal(content: any, departementId: number): void {
    this.projetsService.getProjets().subscribe({
      next: (data) => {
        this.projets = data.filter(p => p.departement?.id === departementId);
        this.modalService.open(content, { centered: true, size: 'lg', backdrop: 'static', keyboard: false });
      },
      error: (err) => {
        console.error('Error loading projets', err);
        this.toastService.show('Erreur lors du chargement des projets', 'danger');
      }
    });
  }
}
