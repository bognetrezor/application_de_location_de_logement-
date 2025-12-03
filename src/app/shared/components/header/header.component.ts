import { Component, Output, EventEmitter, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { LogementService } from '../../../services/logement.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, FormsModule],
  template: `
    <header class="sticky top-0 z-50 glass-effect shadow-md">
      <div class="max-w-7xl mx-auto px-4">
        <div class="flex justify-between items-center h-16">
          <!-- Logo -->
          <a routerLink="/" class="flex items-center space-x-2">
            <i class="fas fa-home text-2xl text-primary-600"></i>
            <span class="text-xl font-bold text-gradient">MonLogement.cm</span>
          </a>
          
          <!-- Zone géographique avec recherche intégrée -->
          <div class="hidden md:flex flex-1 max-w-md mx-8">
            <div class="relative w-full">
              <input
                type="text"
                [(ngModel)]="searchQuery"
                (keyup.enter)="onSearch()"
                (input)="onSearchInput()"
                placeholder="Zone géographique : quartier, ville..."
                class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all">
              <i class="fas fa-map-marker-alt absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
              
              <!-- Bouton reset visible uniquement si recherche active -->
              <button 
                *ngIf="hasActiveSearch()"
                (click)="resetSearch()"
                class="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 px-2 py-1 rounded-full hover:bg-gray-100 transition-colors"
                title="Effacer la recherche">
                <i class="fas fa-times text-sm"></i>
              </button>
            </div>
          </div>
          
          <!-- Navigation et Boutons -->
          <div class="flex items-center space-x-4">
            <!-- Navigation -->
            <nav class="hidden lg:flex items-center space-x-6">
              <a routerLink="/" routerLinkActive="text-primary-600" 
                 [routerLinkActiveOptions]="{exact: true}"
                 class="text-gray-700 hover:text-primary-600 transition-colors">
                Accueil
              </a>
              <a href="#" class="text-gray-700 hover:text-primary-600 transition-colors">
                Nos Services
              </a>
              <a href="#" class="text-gray-700 hover:text-primary-600 transition-colors">
                Contact
              </a>
            </nav>
            
            <!-- Bouton de recherche mobile -->
            <button 
              class="md:hidden text-gray-700 hover:text-primary-600 transition-colors"
              (click)="toggleMobileSearch()">
              <i class="fas fa-map-marker-alt text-xl"></i>
            </button>
            
            <!-- Bouton Ajouter Logement -->
            <button 
              (click)="addLogement.emit()"
              class="bg-primary-600 text-white px-4 sm:px-6 py-2 rounded-lg hover:bg-primary-700 transition-all duration-300 hover:shadow-lg transform hover:-translate-y-1 flex items-center space-x-2">
              <i class="fas fa-plus"></i>
              <span class="hidden sm:inline">Ajouter un logement</span>
              <span class="sm:hidden">Ajouter</span>
            </button>
          </div>
          
          <!-- Menu mobile -->
          <button class="lg:hidden text-gray-700" (click)="toggleMobileMenu()">
            <i class="fas fa-bars text-2xl"></i>
          </button>
        </div>
        
        <!-- Zone géographique mobile -->
        <div *ngIf="showMobileSearch()" class="md:hidden py-3 border-t border-gray-200">
          <div class="relative">
            <input
              type="text"
              [(ngModel)]="searchQuery"
              (keyup.enter)="onSearch()"
              (input)="onSearchInput()"
              placeholder="Zone géographique : quartier, ville..."
              class="w-full pl-10 pr-12 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
            <i class="fas fa-map-marker-alt absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
            <button 
              (click)="toggleMobileSearch()"
              class="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 px-2">
              <i class="fas fa-times"></i>
            </button>
          </div>
        </div>
        
        <!-- Menu mobile -->
        <div *ngIf="showMobileMenu()" class="lg:hidden py-3 border-t border-gray-200">
          <nav class="flex flex-col space-y-3">
            <a routerLink="/" routerLinkActive="text-primary-600" 
               [routerLinkActiveOptions]="{exact: true}"
               (click)="toggleMobileMenu()"
               class="text-gray-700 hover:text-primary-600 transition-colors px-2 py-1">
              Accueil
            </a>
            <a href="#" 
               (click)="toggleMobileMenu()"
               class="text-gray-700 hover:text-primary-600 transition-colors px-2 py-1">
              Nos Services
            </a>
            <a href="#" 
               (click)="toggleMobileMenu()"
               class="text-gray-700 hover:text-primary-600 transition-colors px-2 py-1">
              Contact
            </a>
          </nav>
        </div>
      </div>
    </header>
  `,
  styles: [`
    :host {
      display: block;
    }
    
    .glass-effect {
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid rgba(255, 255, 255, 0.2);
    }
    
    .text-gradient {
      background: linear-gradient(135deg, #3B82F6 0%, #1D4ED8 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    
    input:focus {
      transform: translateY(-1px);
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }
  `]
})
export class HeaderComponent {
  @Output() addLogement = new EventEmitter<void>();
  
  // Services injectés
  private logementService = inject(LogementService);
  private router = inject(Router);
  
  // État de la recherche
  searchQuery = '';
  showMobileSearch = signal(false);
  showMobileMenu = signal(false);
  private searchTimeout: any;
  
  /**
   * Gestion de la saisie de recherche (recherche en temps réel)
   */
  onSearchInput(): void {
    const query = this.searchQuery.trim();
    
    // Si le champ est vidé, réinitialiser
    if (!query) {
      this.resetSearch();
      return;
    }
    
    // Recherche automatique après 2 caractères
    if (query.length >= 2) {
      // Déboucer la recherche pour éviter trop d'appels
      clearTimeout(this.searchTimeout);
      this.searchTimeout = setTimeout(() => {
        this.performSearchIfOnHome(query);
      }, 300);
    }
  }
  
  /**
   * Effectuer la recherche seulement si on est sur l'accueil
   */
  private performSearchIfOnHome(query: string): void {
    if (this.router.url === '/') {
      this.performSearch(query);
    }
  }
  
  /**
   * Effectuer la recherche (validation manuelle par Entrée)
   */
  onSearch(): void {
    const query = this.searchQuery.trim();
    
    if (!query) {
      return;
    }
    
    console.log('🔍 Recherche header (zone géographique):', query);
    
    // Si on n'est pas sur la page d'accueil, y naviguer d'abord
    if (this.router.url !== '/') {
      this.router.navigate(['/'], { 
        queryParams: { search: query },
        queryParamsHandling: 'merge'
      });
    } else {
      // Si on est déjà sur l'accueil, effectuer la recherche directement
      this.performSearch(query);
    }
    
    // Fermer la recherche mobile
    this.showMobileSearch.set(false);
  }
  
  /**
   * Effectuer la recherche avec le service
   */
  private performSearch(query: string): void {
    // Utiliser le service de logement pour filtrer par zone géographique
    this.logementService.updateFiltres({
      zone: query
    });
    
    // Scroll vers la section des résultats si on est sur l'accueil
    setTimeout(() => {
      const logementsSection = document.querySelector('.logements-section');
      if (logementsSection) {
        logementsSection.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  }
  
  /**
   * Réinitialiser la recherche
   */
  resetSearch(): void {
    this.searchQuery = '';
    this.logementService.updateFiltres({});
    clearTimeout(this.searchTimeout);
    console.log('🔄 Recherche zone géographique réinitialisée');
  }
  
  /**
   * Vérifier si une recherche est active
   */
  hasActiveSearch(): boolean {
    return this.searchQuery.trim().length > 0;
  }
  
  /**
   * Toggle du menu mobile
   */
  toggleMobileMenu(): void {
    this.showMobileMenu.update(show => !show);
    this.showMobileSearch.set(false); // Fermer la recherche si ouverte
  }
  
  /**
   * Toggle de la recherche mobile
   */
  toggleMobileSearch(): void {
    this.showMobileSearch.update(show => !show);
    this.showMobileMenu.set(false); // Fermer le menu si ouvert
  }
}