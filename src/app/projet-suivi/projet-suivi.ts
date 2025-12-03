import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProjetsService, Projet } from '../projets/projets.service';
import { EmployesService, Employe } from '../employes/employes.service';
import { PatientsService, Patient } from '../patients/patients.service';
import { ToastService } from '../services/toast.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-projet-suivi',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './projet-suivi.html',
  styleUrl: './projet-suivi.css',
})
export class ProjetSuiviComponent implements OnInit {
  projetId!: number;
  projet: Projet | null = null;
  employes: Employe[] = [];
  patients: Patient[] = [];
  updateForm: FormGroup;
  notes: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private projetsService: ProjetsService,
    private employesService: EmployesService,
    private patientsService: PatientsService,
    private fb: FormBuilder,
    private toastService: ToastService,
    public authService: AuthService
  ) {
    this.updateForm = this.fb.group({
      statut: ['', Validators.required],
      notes: ['']
    });
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.projetId = +params['id'];
      this.loadProjetDetails();
    });
  }

  loadProjetDetails(): void {
    this.projetsService.getProjet(this.projetId).subscribe({
      next: (projet) => {
        this.projet = projet;
        this.updateForm.patchValue({
          statut: projet.statut || 'En cours'
        });
        this.loadEmployes();
        this.loadPatients();
      },
      error: (err) => {
        console.error('Error loading project', err);
        this.toastService.show('Erreur lors du chargement du projet', 'danger');
      }
    });
  }

  loadEmployes(): void {
    this.projetsService.getEmployesByProjet(this.projetId).subscribe({
      next: (data) => {
        this.employes = data;
      },
      error: (err) => console.error('Error loading employes', err)
    });
  }

  loadPatients(): void {
    this.patientsService.getPatientsByProjet(this.projetId).subscribe({
      next: (data) => {
        this.patients = data;
      },
      error: (err) => console.error('Error loading patients', err)
    });
  }

  updateProjetStatus(): void {
    if (this.updateForm.valid && this.projet) {
      const updatedProjet = {
        ...this.projet,
        statut: this.updateForm.value.statut
      };

      this.projetsService.updateProjet(this.projetId, updatedProjet).subscribe({
        next: () => {
          this.toastService.show('Statut du projet mis à jour avec succès', 'success');
          this.loadProjetDetails();
        },
        error: (err) => {
          console.error('Error updating project', err);
          this.toastService.show('Erreur lors de la mise à jour', 'danger');
        }
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/projets']);
  }

  getStatusBadgeClass(statut: string): string {
    switch(statut) {
      case 'Terminé': return 'bg-success';
      case 'En cours': return 'bg-warning text-dark';
      case 'En attente': return 'bg-secondary';
      default: return 'bg-info';
    }
  }

  calculateProgress(): number {
    if (!this.projet || !this.projet.dateDebut) return 0;

    const startDate = new Date(this.projet.dateDebut);
    const endDate = this.projet.dateFin ? new Date(this.projet.dateFin) : new Date();
    const today = new Date();

    if (today < startDate) return 0;
    if (today > endDate) return 100;

    const totalDuration = endDate.getTime() - startDate.getTime();
    const elapsed = today.getTime() - startDate.getTime();

    return Math.round((elapsed / totalDuration) * 100);
  }
}
