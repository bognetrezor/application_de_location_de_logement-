import { Injectable, signal, computed, inject, effect } from '@angular/core';
import { Router } from '@angular/router';
import { LogementService } from '../services/logement.service';
import { FiltreRecherche, Logement } from '../models/logement.model';
import { ReservationAchat } from '../models/reservation-achat.model';

@Injectable()
export class HomeController {
  // Services injectés
  private logementService = inject(LogementService);
  private router = inject(Router);
  
  // Signals pour la gestion d'état
  public showForfaitDialog = signal(false);
  public showReservationDialog = signal(false);
  public selectedLogementForReservation = signal<Logement | null>(null);
  
  // Signals pour la recherche (version simplifiée pour debug)
  public searchQuery = signal('');
  public selectedTaille = signal<'petit' | 'moyen' | 'grand' | null>(null);
  public selectedNombrePieces = signal<number | null>(null);
  
  constructor() {
    // Debug pour voir les logements chargés
    effect(() => {
      const logements = this.logementService.logementsFiltres();
      console.log('🏠 Logements chargés:', logements.length, logements);
      
      // Debug pour les filtres
      const filtres = this.searchQuery();
      if (filtres) {
        console.log('🔍 Filtre actuel:', filtres);
        // Recherche manuelle pour debug
        this.debugSearch(filtres, logements);
      }
    });
  }
  
  /**
   * Debug de la recherche
   */
  private debugSearch(query: string, allLogements: Logement[]): void {
    console.log('🔍 DEBUG RECHERCHE:');
    console.log('- Terme recherché:', query);
    console.log('- Tous les logements:', allLogements.length);
    
    // Test de recherche manuelle
    const normalizedQuery = this.normalizeText(query);
    console.log('- Terme normalisé:', normalizedQuery);
    
    allLogements.forEach((logement, index) => {
      const searchableText = [
        logement.titre,
        logement.description,
        logement.localisation.quartier,
        logement.localisation.sousQuartier,
        logement.localisation.ville,
        logement.type,
        ...logement.commodites
      ].map(text => this.normalizeText(text)).join(' ');
      
      const matches = searchableText.includes(normalizedQuery);
      
      console.log(`- Logement ${index + 1}:`, {
        titre: logement.titre,
        quartier: logement.localisation.quartier,
        sousQuartier: logement.localisation.sousQuartier,
        texteSearchable: searchableText,
        matches: matches
      });
    });
  }
  
  /**
   * Normaliser le texte pour la recherche
   */
  private normalizeText(text: string): string {
    if (!text) return '';
    
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Supprime les accents
      .replace(/[^a-z0-9]/g, '') // Garde seulement lettres et chiffres
      .trim();
  }
  
  // Utiliser directement le service logement
  get logements() {
    return this.logementService.logementsFiltres;
  }
  
  // Getter pour l'état de chargement
  get loading() {
    return this.logementService.loading;
  }
  
  /**
   * Méthode pour la recherche simple avec debug
   */
  public onSearch(): void {
    console.log('🔍 Recherche déclenchée:', this.searchQuery());
    
    const filtres: FiltreRecherche = {
      zone: this.searchQuery(),
      taille: this.selectedTaille() || undefined,
      nombrePieces: this.selectedNombrePieces() || undefined
    };
    
    console.log('🔍 Filtres envoyés:', filtres);
    this.logementService.updateFiltres(filtres);
  }
  
  /**
   * Réinitialiser les filtres
   */
  public resetFilters(): void {
    console.log('🔄 Réinitialisation des filtres');
    
    this.searchQuery.set('');
    this.selectedTaille.set(null);
    this.selectedNombrePieces.set(null);
    this.logementService.updateFiltres({});
  }
  
  // Méthode pour naviguer vers les détails d'un logement
  public navigateToDetail(id: string) {
    this.logementService.incrementVues(id);
    this.router.navigate(['/logement', id]);
  }
  
  // Méthode pour afficher le dialogue de forfait
  public openAddLogement() {
    this.showForfaitDialog.set(true);
  }
  
  // Méthode pour fermer le dialogue de forfait
  public closeForfaitDialog() {
    this.showForfaitDialog.set(false);
  }
  
  // Méthode pour choisir un forfait
  public selectForfait(type: 'gratuit' | 'payant') {
    this.closeForfaitDialog();
    localStorage.setItem('selectedForfait', type);
    this.router.navigate(['/ajouter-logement']);
  }
  
  // Méthode pour ouvrir le dialogue de réservation
  public openReservationDialog(logement: Logement) {
    this.selectedLogementForReservation.set(logement);
    this.showReservationDialog.set(true);
  }
  
  // Méthode pour fermer le dialogue de réservation
  public closeReservationDialog() {
    this.showReservationDialog.set(false);
    this.selectedLogementForReservation.set(null);
  }
  
  // Méthode pour traiter une réservation créée
  public onReservationCreated(reservation: ReservationAchat) {
    console.log('🎉 Nouvelle réservation créée:', reservation);
  }
}