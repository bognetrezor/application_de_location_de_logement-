import { Injectable, computed, signal } from '@angular/core';
import { Logement } from '../models/logement.model';

export interface SearchFilters {
  query: string;
  type?: string;
  taille?: 'petit' | 'moyen' | 'grand';
  nombrePieces?: number;
  prixMin?: number;
  prixMax?: number;
  quartier?: string;
  ville?: string;
}

export interface SearchResult {
  logements: Logement[];
  totalCount: number;
  searchTime: number;
  hasResults: boolean;
  suggestions: string[];
}

@Injectable({
  providedIn: 'root'
})
export class FrontendSearchService {
  
  // Signals pour l'état de recherche
  private allLogements = signal<Logement[]>([]);
  private currentFilters = signal<SearchFilters>({ query: '' });
  private isSearching = signal(false);
  
  // Computed pour les résultats filtrés
  public searchResults = computed(() => {
    const filters = this.currentFilters();
    const logements = this.allLogements();
    
    if (!filters.query && !this.hasActiveFilters(filters)) {
      return {
        logements,
        totalCount: logements.length,
        searchTime: 0,
        hasResults: true,
        suggestions: []
      };
    }
    
    const startTime = performance.now();
    const filtered = this.filterLogements(logements, filters);
    const searchTime = performance.now() - startTime;
    
    return {
      logements: filtered,
      totalCount: filtered.length,
      searchTime,
      hasResults: filtered.length > 0,
      suggestions: this.generateSuggestions(logements, filters)
    };
  });
  
  // Computed pour les statistiques de recherche
  public searchStats = computed(() => {
    const results = this.searchResults();
    const total = this.allLogements().length;
    
    return {
      showing: results.logements.length,
      total,
      percentage: total > 0 ? Math.round((results.logements.length / total) * 100) : 0,
      searchTime: results.searchTime
    };
  });
  
  /**
   * Mettre à jour la liste des logements disponibles
   */
  updateLogements(logements: Logement[]): void {
    this.allLogements.set(logements);
  }
  
  /**
   * Effectuer une recherche avec filtres
   */
  search(filters: SearchFilters): SearchResult {
    this.isSearching.set(true);
    this.currentFilters.set(filters);
    
    // Simuler un délai de recherche pour l'UX
    setTimeout(() => this.isSearching.set(false), 100);
    
    return this.searchResults();
  }
  
  /**
   * Recherche par texte simple
   */
  searchByText(query: string): SearchResult {
    return this.search({ query: query.trim() });
  }
  
  /**
   * Réinitialiser la recherche
   */
  reset(): void {
    this.currentFilters.set({ query: '' });
  }
  
  /**
   * Obtenir les filtres actifs
   */
  getCurrentFilters(): SearchFilters {
    return this.currentFilters();
  }
  
  /**
   * Vérifier si des filtres sont actifs
   */
  private hasActiveFilters(filters: SearchFilters): boolean {
    return !!(filters.type || filters.taille || filters.nombrePieces || 
             filters.prixMin || filters.prixMax || filters.quartier || filters.ville ||
             (filters.query && filters.query.trim().length > 0));
  }
  
  /**
   * Filtrer les logements selon les critères
   */
  private filterLogements(logements: Logement[], filters: SearchFilters): Logement[] {
    return logements.filter(logement => {
      // Recherche textuelle
      if (filters.query && !this.matchesTextSearch(logement, filters.query)) {
        return false;
      }
      
      // Filtre par type
      if (filters.type && logement.type !== filters.type) {
        return false;
      }
      
      // Filtre par taille
      if (filters.taille && !this.matchesTaille(logement, filters.taille)) {
        return false;
      }
      
      // Filtre par nombre de pièces
      if (filters.nombrePieces && logement.nombrePieces !== filters.nombrePieces) {
        return false;
      }
      
      // Filtre par prix
      if (filters.prixMin && logement.prix < filters.prixMin) {
        return false;
      }
      
      if (filters.prixMax && logement.prix > filters.prixMax) {
        return false;
      }
      
      // Filtre par quartier
      if (filters.quartier && !this.matchesLocation(logement, filters.quartier)) {
        return false;
      }
      
      // Filtre par ville
      if (filters.ville && !logement.localisation.ville.toLowerCase().includes(filters.ville.toLowerCase())) {
        return false;
      }
      
      return true;
    });
  }
  
  /**
   * Vérifier si un logement correspond à la recherche textuelle
   */
  private matchesTextSearch(logement: Logement, query: string): boolean {
    const searchTerms = query.toLowerCase().split(' ').filter(term => term.length > 0);
    
    // Texte à rechercher dans le logement
    const searchableText = [
      logement.titre,
      logement.description,
      logement.type,
      logement.localisation.quartier,
      logement.localisation.sousQuartier,
      logement.localisation.ville,
      logement.proprietaire.nom,
      ...logement.commodites
    ].join(' ').toLowerCase();
    
    // Tous les termes doivent être trouvés
    return searchTerms.every(term => searchableText.includes(term));
  }
  
  /**
   * Vérifier si un logement correspond à la taille
   */
  private matchesTaille(logement: Logement, taille: 'petit' | 'moyen' | 'grand'): boolean {
    const surface = logement.surface;
    
    switch (taille) {
      case 'petit': return surface <= 30;
      case 'moyen': return surface > 30 && surface <= 60;
      case 'grand': return surface > 60;
      default: return true;
    }
  }
  
  /**
   * Vérifier si un logement correspond à la localisation
   */
  private matchesLocation(logement: Logement, location: string): boolean {
    const locationText = [
      logement.localisation.quartier,
      logement.localisation.sousQuartier,
      logement.localisation.ville
    ].join(' ').toLowerCase();
    
    return locationText.includes(location.toLowerCase());
  }
  
  /**
   * Générer des suggestions basées sur la recherche
   */
  private generateSuggestions(allLogements: Logement[], filters: SearchFilters): string[] {
    if (!filters.query || filters.query.length < 2) {
      return [];
    }
    
    const suggestions = new Set<string>();
    const query = filters.query.toLowerCase();
    
    // Suggestions de quartiers
    allLogements.forEach(logement => {
      [logement.localisation.quartier, logement.localisation.sousQuartier].forEach(location => {
        if (location.toLowerCase().includes(query)) {
          suggestions.add(location);
        }
      });
    });
    
    // Suggestions de types
    const types = ['chambre', 'studio', 'appartement', 'maison'];
    types.forEach(type => {
      if (type.includes(query)) {
        suggestions.add(type);
      }
    });
    
    // Suggestions de commodités populaires
    const commoditesPopulaires = ['wifi', 'parking', 'sécurité', 'jardin', 'balcon', 'cuisine'];
    commoditesPopulaires.forEach(commodite => {
      if (commodite.includes(query)) {
        suggestions.add(commodite);
      }
    });
    
    return Array.from(suggestions).slice(0, 5);
  }
  
  /**
   * Obtenir les quartiers populaires
   */
  getPopularQuartiers(): string[] {
    const logements = this.allLogements();
    const quartierCount = new Map<string, number>();
    
    logements.forEach(logement => {
      const quartier = logement.localisation.quartier;
      quartierCount.set(quartier, (quartierCount.get(quartier) || 0) + 1);
    });
    
    return Array.from(quartierCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([quartier]) => quartier);
  }
  
  /**
   * Obtenir les fourchettes de prix populaires
   */
  getPriceRanges(): Array<{label: string, min: number, max: number}> {
    return [
      { label: 'Moins de 30 000 FCFA', min: 0, max: 30000 },
      { label: '30 000 - 50 000 FCFA', min: 30000, max: 50000 },
      { label: '50 000 - 100 000 FCFA', min: 50000, max: 100000 },
      { label: '100 000 - 200 000 FCFA', min: 100000, max: 200000 },
      { label: 'Plus de 200 000 FCFA', min: 200000, max: Infinity }
    ];
  }
  
  /**
   * Obtenir les statistiques globales
   */
  getGlobalStats(): {
    totalLogements: number;
    avgPrice: number;
    minPrice: number;
    maxPrice: number;
    quartiers: number;
    types: Array<{type: string, count: number}>;
  } {
    const logements = this.allLogements();
    
    if (logements.length === 0) {
      return {
        totalLogements: 0,
        avgPrice: 0,
        minPrice: 0,
        maxPrice: 0,
        quartiers: 0,
        types: []
      };
    }
    
    const prices = logements.map(l => l.prix);
    const quartiers = new Set(logements.map(l => l.localisation.quartier));
    const typeCount = new Map<string, number>();
    
    logements.forEach(logement => {
      typeCount.set(logement.type, (typeCount.get(logement.type) || 0) + 1);
    });
    
    return {
      totalLogements: logements.length,
      avgPrice: Math.round(prices.reduce((sum, price) => sum + price, 0) / prices.length),
      minPrice: Math.min(...prices),
      maxPrice: Math.max(...prices),
      quartiers: quartiers.size,
      types: Array.from(typeCount.entries()).map(([type, count]) => ({ type, count }))
    };
  }
  
  /**
   * État de chargement
   */
  get loading() {
    return this.isSearching.asReadonly();
  }
}