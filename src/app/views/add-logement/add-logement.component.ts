import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LogementService } from '../../services/logement.service';
import { AuthService } from '../../services/auth.service';
import { FooterComponent } from '../../shared/components/footer/footer.component';

@Component({
  selector: 'app-add-logement',
  standalone: true,
  imports: [CommonModule, FormsModule, FooterComponent],
  templateUrl: './add-logement.component.html',
  styleUrls: ['./add-logement.component.scss']
})
export class AddLogementComponent {
  selectedForfait = localStorage.getItem('selectedForfait') || '';
  showForfaitSelection = signal(!this.selectedForfait);
  
  // Signals pour le formulaire
  titre = signal('');
  description = signal('');
  type = signal<'chambre' | 'studio' | 'appartement' | 'maison'>('chambre');
  prix = signal<number>(0);
  surface = signal<number>(0);
  nombrePieces = signal<number>(1);
  quartier = signal('');
  sousQuartier = signal('');
  ville = signal('Yaoundé');
  commodites = signal<string[]>([]);
  images = signal<File[]>([]);
  
  // Options de commodités
  commoditesOptions = [
    'Eau', 'Électricité', 'WiFi', 'Parking', 'Sécurité',
    'Cuisine équipée', 'Salle de bain privée', 'Balcon',
    'Climatisation', 'Meublé'
  ];
  
  // État de soumission
  submitting = signal(false);
  errors = signal<string[]>([]);
  
  constructor(
    private router: Router,
    private logementService: LogementService,
    private authService: AuthService
  ) {
    // Vérifier si l'utilisateur est connecté
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/']);
    }
  }
  
  goBack() {
    this.router.navigate(['/']);
  }

  selectForfait(forfait: 'gratuit' | 'payant') {
    this.selectedForfait = forfait;
    localStorage.setItem('selectedForfait', forfait);
    this.showForfaitSelection.set(false);
  }

  changeSelectedForfait() {
    this.showForfaitSelection.set(true);
    localStorage.removeItem('selectedForfait');
    this.selectedForfait = '';
  }
  
  onImageChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      const files = Array.from(input.files);
      
      // Vérifier la limite selon le forfait
      const maxImages = this.selectedForfait === 'gratuit' ? 3 : 10;
      if (files.length > maxImages) {
        this.errors.set([`Maximum ${maxImages} images autorisées pour le forfait ${this.selectedForfait}`]);
        return;
      }
      
      this.images.set(files);
    }
  }
  
  toggleCommodite(commodite: string) {
    const current = this.commodites();
    const index = current.indexOf(commodite);
    
    if (index > -1) {
      current.splice(index, 1);
    } else {
      current.push(commodite);
    }
    
    this.commodites.set([...current]);
  }
  
  isValidForm(): boolean {
    this.errors.set([]);
    const errs: string[] = [];
    
    if (!this.titre().trim()) errs.push('Le titre est requis');
    if (!this.description().trim()) errs.push('La description est requise');
    if (this.prix() <= 0) errs.push('Le prix doit être supérieur à 0');
    if (this.surface() <= 0) errs.push('La surface doit être supérieure à 0');
    if (!this.quartier().trim()) errs.push('Le quartier est requis');
    if (!this.sousQuartier().trim()) errs.push('Le sous-quartier est requis');
    if (this.images().length === 0) errs.push('Au moins une image est requise');
    
    this.errors.set(errs);
    return errs.length === 0;
  }
  
  async onSubmit() {
    if (!this.isValidForm()) return;
    
    this.submitting.set(true);
    
    try {
      // Simuler l'upload d'images
      const imageUrls = this.images().map((file, index) => ({
        url: URL.createObjectURL(file),
        alt: `Image ${index + 1}`,
        type: 'image' as const,
        isMain: index === 0
      }));
      
      // Créer le logement
      const user = this.authService.currentUser();
      if (!user) return;
      
      this.logementService.addLogement({
        titre: this.titre(),
        description: this.description(),
        type: this.type(),
        prix: this.prix(),
        surface: this.surface(),
        nombrePieces: this.nombrePieces(),
        localisation: {
          quartier: this.quartier(),
          sousQuartier: this.sousQuartier(),
          ville: this.ville()
        },
        images: imageUrls,
        commodites: this.commodites(),
        disponible: true,
        proprietaire: {
          id: user.id,
          nom: `${user.prenom} ${user.nom}`,
          telephone: user.telephone,
          email: user.email
        },
        forfait: this.selectedForfait as 'gratuit' | 'payant'
      });
      
      // Rediriger vers la page d'accueil
      this.router.navigate(['/']);
    } catch (error) {
      this.errors.set(['Une erreur est survenue lors de l\'ajout du logement']);
    } finally {
      this.submitting.set(false);
    }
  }
}
