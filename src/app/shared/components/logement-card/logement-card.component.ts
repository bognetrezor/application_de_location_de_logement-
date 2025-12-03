import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Logement } from '../../../models/logement.model';
import { ImageManagerService } from '../../../services/image-manager.service';

@Component({
  selector: 'app-logement-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-xl shadow-md overflow-hidden transition-all-smooth hover:shadow-2xl">
      <!-- Image stable et cohérente -->
      <div class="relative h-56 overflow-hidden group cursor-pointer" (click)="onCardClick()">
        <!-- TOUJOURS utiliser l'image cohérente basée sur l'ID du logement -->
        <img 
          [src]="getConsistentImage()"
          [alt]="'Logement ' + logement.type + ' au Cameroun'"
          class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          (error)="onImageError($event)">
        
        <!-- Badge type de logement -->
        <div class="absolute top-4 left-4">
          <span class="px-3 py-1 bg-white/90 text-gray-800 text-sm font-medium rounded-full backdrop-blur-sm">
            {{ getDisplayType() }}
          </span>
        </div>
        
        <!-- Overlay au survol -->
        <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div class="absolute bottom-4 left-4 text-white">
            <p class="text-sm opacity-90">{{ logement.nombrePieces }} pièce(s) • {{ logement.surface }}m²</p>
          </div>
        </div>
      </div>
      
      <!-- Contenu -->
      <div class="p-5">
        <!-- Type et localisation -->
        <div class="flex items-center justify-between mb-2">
          <span class="text-xs font-medium text-primary-600 uppercase tracking-wider">
            {{ getDisplayType() }}
          </span>
          <div class="flex items-center text-gray-500 text-sm">
            <i class="fas fa-eye mr-1"></i>
            {{ logement.vues }}
          </div>
        </div>
        
        <!-- Titre -->
        <h3 class="text-lg font-semibold text-gray-800 mb-2 line-clamp-2 cursor-pointer" (click)="onCardClick()">
          {{ logement.titre }}
        </h3>
        
        <!-- Localisation -->
        <div class="flex items-center text-gray-600 text-sm mb-3">
          <i class="fas fa-map-marker-alt mr-2 text-primary-500"></i>
          <span>{{ logement.localisation.sousQuartier }}, {{ logement.localisation.ville }}</span>
        </div>
        
        <!-- Prix -->
        <div class="flex items-center justify-between pt-3 border-t border-gray-100 gap-4">
          <div>
            <p class="text-2xl font-bold text-primary-600 whitespace-nowrap">
              {{ logement.prix | number }} <span class="text-sm font-normal text-gray-500">FCFA/mois</span>
            </p>
          </div>
          <button 
            (click)="onContactClick($event)"
            class="flex items-center gap-2 px-3 py-2 bg-primary-100 text-primary-600 rounded-lg hover:bg-primary-200 transition-colors text-sm font-medium whitespace-nowrap">
            <span>Contacter propriétaire</span>
            <i class="fas fa-arrow-right"></i>
          </button>
        </div>
        
        <!-- Commodités -->
        <div class="mt-3 flex flex-wrap gap-2">
          <span 
            *ngFor="let commodite of logement.commodites.slice(0, 3)"
            class="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
            {{ commodite }}
          </span>
          <span 
            *ngIf="logement.commodites.length > 3"
            class="text-xs px-2 py-1 bg-primary-100 text-primary-600 rounded-full">
            +{{ logement.commodites.length - 3 }}
          </span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
    
    .line-clamp-2 {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    
    .transition-all-smooth {
      transition: all 0.3s ease;
    }
  `]
})
export class LogementCardComponent {
  @Input() logement!: Logement;
  @Output() contactClick = new EventEmitter<Logement>();

  private imageManager = inject(ImageManagerService);
  private router = inject(Router);

  /**
   * Obtenir l'image cohérente pour ce logement
   */
  getConsistentImage(): string {
    return this.imageManager.getLogementMainImage(this.logement);
  }

  /**
   * Obtenir le type d'affichage formaté
   */
  getDisplayType(): string {
    const type = this.imageManager.detectType(this.logement);
    
    switch (type) {
      case 'chambre': return 'Chambre';
      case 'studio': return 'Studio';
      case 'appartement': return 'Appartement';
      case 'maison': return 'Maison';
      default: return 'Logement';
    }
  }

  /**
   * Gestion des erreurs d'image
   */
  onImageError(event: any): void {
    console.warn('Erreur chargement image pour logement:', this.logement.id);
    
    // Image de fallback
    event.target.src = 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600&h=400&fit=crop&auto=format&q=80';
  }

  /**
   * Gestion du clic sur la carte (navigation vers le détail)
   */
  onCardClick(): void {
    this.router.navigate(['/logement', this.logement.id]);
  }

  /**
   * Gestion du clic sur "Contacter" (ne pas propager l'événement de la carte)
   */
  onContactClick(event: Event): void {
    event.stopPropagation(); // Empêcher la navigation
    
    // Naviguer directement vers la page de détail
    this.router.navigate(['/logement', this.logement.id]);
  }
}