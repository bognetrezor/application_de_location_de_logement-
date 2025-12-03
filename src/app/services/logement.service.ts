import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, BehaviorSubject, catchError, map, tap, throwError, firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';

// Models et interfaces
import { Logement, FiltreRecherche, ImageLogement } from '../models/logement.model';
import { 
  ApiResponse, 
  BackendLogement, 
  CreateLogementDto,
  UpdateLogementDto,
  LogementFilters,
  PagedResponse,
  UploadImageResponse,
  LogementStats
} from '../interfaces/api.interface';

// Services
import { LogementMappingService } from './logement-mapping.service';
import { AuthService } from './auth.service';
import { CommoditeService } from './commodite.service';

@Injectable({
  providedIn: 'root'
})
export class LogementService {
  private http = inject(HttpClient);
  private mappingService = inject(LogementMappingService);
  private authService = inject(AuthService);
  private commoditeService = inject(CommoditeService);

  // ===============================
  // SIGNALS ET ÉTATS
  // ===============================

  // Signal pour stocker tous les logements
  private logementsSignal = signal<Logement[]>([]);
  
  // Signal pour les filtres actifs
  private filtresSignal = signal<FiltreRecherche>({});
  
  // Signal pour l'état de chargement
  public loading = signal<boolean>(false);
  
  // Signal pour les erreurs
  public error = signal<string | null>(null);
  
  // Signal pour la pagination
  private paginationSignal = signal<{
    currentPage: number;
    totalPages: number;
    totalElements: number;
    pageSize: number;
  }>({
    currentPage: 0,
    totalPages: 0,
    totalElements: 0,
    pageSize: 20
  });

  // ===============================
  // COMPUTED SIGNALS
  // ===============================

  // Computed signal pour les logements filtrés (côté client pour compatibilité)
  public logementsFiltres = computed(() => {
    const logements = this.logementsSignal();
    const filtres = this.filtresSignal();
    
    console.log('🔍 Filtrage logements:', {
      totalLogements: logements.length,
      filtres: filtres,
      logementsData: logements.map(l => ({
        id: l.id,
        titre: l.titre,
        quartier: l.localisation.quartier,
        sousQuartier: l.localisation.sousQuartier,
        ville: l.localisation.ville
      }))
    });
    
    return logements.filter(logement => {
      // Filtrage par zone géographique (recherche intelligente)
      if (filtres.zone) {
        const zone = this.normalizeText(filtres.zone);
        const searchableText = [
          logement.titre,
          logement.description,
          logement.localisation.quartier,
          logement.localisation.sousQuartier,
          logement.localisation.ville,
          logement.type,
          ...logement.commodites
        ].map(text => this.normalizeText(text)).join(' ');
        
        console.log('🔍 Recherche:', {
          zoneRecherchee: zone,
          texteSearchable: searchableText,
          match: searchableText.includes(zone)
        });
        
        if (!searchableText.includes(zone)) {
          return false;
        }
      }
      
      // Autres filtres existants
      if (filtres.type && logement.type !== filtres.type) {
        return false;
      }
      
      if (filtres.nombrePieces && logement.nombrePieces !== filtres.nombrePieces) {
        return false;
      }
      
      if (filtres.prixMin && logement.prix < filtres.prixMin) {
        return false;
      }
      
      if (filtres.prixMax && logement.prix > filtres.prixMax) {
        return false;
      }
      
      if (filtres.taille) {
        const surface = logement.surface;
        switch (filtres.taille) {
          case 'petit':
            if (surface > 30) return false;
            break;
          case 'moyen':
            if (surface < 30 || surface > 60) return false;
            break;
          case 'grand':
            if (surface < 60) return false;
            break;
        }
      }
      
      return true;
    });
  });

  // Computed pour la pagination
  public pagination = this.paginationSignal.asReadonly();

  // ===============================
  // API ENDPOINTS
  // ===============================

  private readonly API_URL = environment.apiUrl;
  private readonly LOGEMENT_ENDPOINTS = {
    // CRUD de base
    getAll: `${this.API_URL}/logements`,
    getById: (id: number) => `${this.API_URL}/logements/${id}`,
    create: `${this.API_URL}/logements`,
    update: (id: number) => `${this.API_URL}/logements/${id}`,
    delete: (id: number) => `${this.API_URL}/logements/${id}`,
    
    // Recherche et filtrage
    search: `${this.API_URL}/logements/search`,
    
    // Images
    uploadImages: (id: number) => `${this.API_URL}/logements/${id}/images`,
    deleteImage: (logementId: number, imageId: number) => `${this.API_URL}/logements/${logementId}/images/${imageId}`,
    
    // Vues
    incrementVues: (id: number) => `${this.API_URL}/logements/${id}/vues`,
    
    // Statistiques
    getStats: (id: number) => `${this.API_URL}/logements/${id}/stats`,
    
    // Propriétaire
    getMyLogements: `${this.API_URL}/proprietaire/logements`,
    getMyStats: `${this.API_URL}/proprietaire/analytics`
  };

  constructor() {
    this.loadInitialData();
  }

  // ===============================
  // CHARGEMENT INITIAL
  // ===============================

  /**
   * Charger les données initiales
   */
  private async loadInitialData(): Promise<void> {
    try {
      await this.loadLogements();
    } catch (error) {
      console.warn('⚠️ Chargement initial échoué, utilisation des données de demo:', error);
      this.loadDemoData();
    }
  }

  /**
   * Charger les logements depuis le backend
   */
  async loadLogements(filters?: FiltreRecherche): Promise<void> {
    this.loading.set(true);
    this.error.set(null);

    try {
      const backendFilters = filters ? this.mappingService.mapFrontendFiltersToBackend(filters) : {
        page: 0,
        size: 20,
        sort: 'dateCreation',
        direction: 'DESC',
        disponible: true
      };

      const params = this.buildHttpParams(backendFilters);
      
      const response = await firstValueFrom(
        this.http.get<ApiResponse<PagedResponse<BackendLogement>>>(
          this.LOGEMENT_ENDPOINTS.getAll,
          { params }
        )
      );

      if (response.success && response.data) {
        const logements = response.data.content.map(bl => 
          this.mappingService.mapBackendToFrontend(bl)
        );
        
        this.logementsSignal.set(logements);
        
        // Mettre à jour la pagination
        this.paginationSignal.set({
          currentPage: response.data.number,
          totalPages: response.data.totalPages,
          totalElements: response.data.totalElements,
          pageSize: response.data.size
        });

        console.log('✅ Logements chargés depuis le backend:', logements.length);
      } else {
        throw new Error(response.message || 'Erreur lors du chargement des logements');
      }
    } catch (error) {
      console.error('❌ Erreur chargement logements:', error);
      this.error.set(this.getErrorMessage(error));
      
      // Fallback vers les données de demo si le backend n'est pas disponible
      this.loadDemoData();
    } finally {
      this.loading.set(false);
    }
  }

  /**
   * Charger les données de démonstration (fallback)
   */
  private loadDemoData(): void {
    console.log('📂 Chargement des données de démonstration');
    
    const demoLogements: Logement[] = [
      {
        id: '1',
        titre: 'Studio moderne à Mimboman',
        description: 'Studio entièrement meublé avec cuisine équipée',
        type: 'studio',
        prix: 45000,
        surface: 25,
        nombrePieces: 1,
        localisation: {
          quartier: 'Mimboman',
          sousQuartier: 'Entrée 8',
          ville: 'Yaoundé'
        },
        images: [
          { url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&h=400&fit=crop&auto=format&q=80', alt: 'Studio moderne', type: 'image', isMain: true },
          { url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600&h=400&fit=crop&auto=format&q=80', alt: 'Cuisine', type: 'image', isMain: false }
        ],
        commodites: ['Eau', 'Électricité', 'Cuisine équipée', 'WiFi'],
        disponible: true,
        datePublication: new Date('2025-01-15'),
        proprietaire: {
          id: '1',
          nom: 'Jean Kamga',
          telephone: '+237 6XX XXX XXX'
        },
        vues: 125,
        forfait: 'payant'
      },
      {
        id: '2',
        titre: 'Chambre spacieuse à Nkoabang',
        description: 'Grande chambre avec salle de bain privée',
        type: 'chambre',
        prix: 35000,
        surface: 20,
        nombrePieces: 1,
        localisation: {
          quartier: 'Nkoabang',
          sousQuartier: 'Carrefour Etoug-Ebe',
          ville: 'Yaoundé'
        },
        images: [
          { url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&h=400&fit=crop&auto=format&q=80', alt: 'Chambre spacieuse', type: 'image', isMain: true }
        ],
        commodites: ['Eau', 'Électricité', 'Salle de bain privée'],
        disponible: true,
        datePublication: new Date('2025-01-20'),
        proprietaire: {
          id: '2',
          nom: 'Marie Tchinda',
          telephone: '+237 6XX XXX XXX'
        },
        vues: 89,
        forfait: 'gratuit'
      },
      {
        id: '3',
        titre: 'Appartement 2 pièces à Ekounou',
        description: 'Appartement confortable avec balcon',
        type: 'appartement',
        prix: 85000,
        surface: 50,
        nombrePieces: 2,
        localisation: {
          quartier: 'Ekounou',
          sousQuartier: 'Chapelle Obili',
          ville: 'Yaoundé'
        },
        images: [
          { url: 'https://images.unsplash.com/photo-1567767292278-a4f21aa2d36e?w=600&h=400&fit=crop&auto=format&q=80', alt: 'Appartement moderne', type: 'image', isMain: true }
        ],
        commodites: ['Eau', 'Électricité', 'Balcon', 'Parking', 'Sécurité'],
        disponible: true,
        datePublication: new Date('2025-01-18'),
        proprietaire: {
          id: '3',
          nom: 'Paul Njoya',
          telephone: '+237 6XX XXX XXX'
        },
        vues: 234,
        forfait: 'payant'
      }
    ];
    
    this.logementsSignal.set(demoLogements);
  }

  // ===============================
  // MÉTHODES PUBLIQUES - LECTURE
  // ===============================

  /**
   * Normaliser le texte pour la recherche (supprime accents, espaces, met en minuscule)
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
  public async updateFiltres(filtres: FiltreRecherche): Promise<void> {
    this.filtresSignal.set(filtres);
    await this.loadLogements(filtres);
  }

  /**
   * Obtenir un logement par ID
   */
  public async getLogementById(id: string): Promise<Logement | null> {
    try {
      // D'abord chercher dans le cache local
      const cachedLogement = this.logementsSignal().find(l => l.id === id);
      if (cachedLogement) {
        return cachedLogement;
      }

      // Sinon faire un appel API
      const response = await firstValueFrom(
        this.http.get<ApiResponse<BackendLogement>>(
          this.LOGEMENT_ENDPOINTS.getById(parseInt(id))
        )
      );

      if (response.success && response.data) {
        const logement = this.mappingService.mapBackendToFrontend(response.data);
        
        // Ajouter au cache local
        this.logementsSignal.update(logements => {
          const index = logements.findIndex(l => l.id === id);
          if (index >= 0) {
            logements[index] = logement;
          } else {
            logements.push(logement);
          }
          return [...logements];
        });

        return logement;
      }

      return null;
    } catch (error) {
      console.error('❌ Erreur récupération logement:', error);
      this.error.set(this.getErrorMessage(error));
      return null;
    }
  }

  /**
   * Incrémenter les vues d'un logement
   */
  public async incrementVues(id: string): Promise<void> {
    try {
      await firstValueFrom(
        this.http.post<ApiResponse<void>>(
          this.LOGEMENT_ENDPOINTS.incrementVues(parseInt(id)),
          {}
        )
      );

      // Mettre à jour le cache local
      this.logementsSignal.update(logements => 
        logements.map(l => l.id === id ? { ...l, vues: l.vues + 1 } : l)
      );
    } catch (error) {
      console.warn('⚠️ Erreur incrémentation vues:', error);
      // Échec silencieux pour les vues
    }
  }

  // ===============================
  // MÉTHODES PUBLIQUES - ÉCRITURE
  // ===============================

  /**
   * Créer un nouveau logement
   */
  public async createLogement(logementData: {
    titre: string;
    description: string;
    type: 'chambre' | 'studio' | 'appartement' | 'maison';
    prix: number;
    surface: number;
    nombrePieces: number;
    quartier: string;
    sousQuartier: string;
    ville: string;
    commodites: string[];
    forfait: 'gratuit' | 'payant';
  }): Promise<Logement | null> {
    this.loading.set(true);
    this.error.set(null);

    try {
      const createDto = this.mappingService.mapFrontendToCreateDto(logementData);
      
      const response = await firstValueFrom(
        this.http.post<ApiResponse<BackendLogement>>(
          this.LOGEMENT_ENDPOINTS.create,
          createDto
        )
      );

      if (response.success && response.data) {
        const newLogement = this.mappingService.mapBackendToFrontend(response.data);
        
        // Ajouter au cache local
        this.logementsSignal.update(logements => [newLogement, ...logements]);

        console.log('✅ Logement créé avec succès:', newLogement.id);
        return newLogement;
      } else {
        throw new Error(response.message || 'Erreur lors de la création du logement');
      }
    } catch (error) {
      console.error('❌ Erreur création logement:', error);
      this.error.set(this.getErrorMessage(error));
      return null;
    } finally {
      this.loading.set(false);
    }
  }

  /**
   * Mettre à jour un logement existant
   */
  public async updateLogement(id: string, updateData: Partial<{
    titre: string;
    description: string;
    type: 'chambre' | 'studio' | 'appartement' | 'maison';
    prix: number;
    surface: number;
    nombrePieces: number;
    quartier: string;
    sousQuartier: string;
    ville: string;
    commodites: string[];
    disponible: boolean;
  }>): Promise<Logement | null> {
    this.loading.set(true);
    this.error.set(null);

    try {
      // Préparer le DTO de mise à jour
      const updateDto: Partial<UpdateLogementDto> = {
        id: parseInt(id)
      };

      if (updateData.titre) updateDto.titre = updateData.titre;
      if (updateData.description) updateDto.description = updateData.description;
      if (updateData.type) updateDto.type = updateData.type.toUpperCase() as any;
      if (updateData.prix) updateDto.prix = updateData.prix;
      if (updateData.surface) updateDto.surface = updateData.surface;
      if (updateData.nombrePieces) updateDto.nombrePieces = updateData.nombrePieces;
      
      if (updateData.quartier || updateData.sousQuartier || updateData.ville) {
        updateDto.localisation = {
          quartier: updateData.quartier || '',
          sousQuartier: updateData.sousQuartier || '',
          ville: updateData.ville || ''
        };
      }

      if (updateData.commodites) {
        updateDto.commoditeIds = this.commoditeService.getCommoditeIdsByNames(updateData.commodites);
      }

      const response = await firstValueFrom(
        this.http.put<ApiResponse<BackendLogement>>(
          this.LOGEMENT_ENDPOINTS.update(parseInt(id)),
          updateDto
        )
      );

      if (response.success && response.data) {
        const updatedLogement = this.mappingService.mapBackendToFrontend(response.data);
        
        // Mettre à jour le cache local
        this.logementsSignal.update(logements => 
          logements.map(l => l.id === id ? updatedLogement : l)
        );

        console.log('✅ Logement mis à jour avec succès:', id);
        return updatedLogement;
      } else {
        throw new Error(response.message || 'Erreur lors de la mise à jour du logement');
      }
    } catch (error) {
      console.error('❌ Erreur mise à jour logement:', error);
      this.error.set(this.getErrorMessage(error));
      return null;
    } finally {
      this.loading.set(false);
    }
  }

  /**
   * Supprimer un logement
   */
  public async deleteLogement(id: string): Promise<boolean> {
    this.loading.set(true);
    this.error.set(null);

    try {
      const response = await firstValueFrom(
        this.http.delete<ApiResponse<void>>(
          this.LOGEMENT_ENDPOINTS.delete(parseInt(id))
        )
      );

      if (response.success) {
        // Supprimer du cache local
        this.logementsSignal.update(logements => 
          logements.filter(l => l.id !== id)
        );

        console.log('✅ Logement supprimé avec succès:', id);
        return true;
      } else {
        throw new Error(response.message || 'Erreur lors de la suppression du logement');
      }
    } catch (error) {
      console.error('❌ Erreur suppression logement:', error);
      this.error.set(this.getErrorMessage(error));
      return false;
    } finally {
      this.loading.set(false);
    }
  }

  // ===============================
  // GESTION DES IMAGES
  // ===============================

  /**
   * Uploader des images pour un logement
   */
  public async uploadImages(logementId: string, files: File[]): Promise<ImageLogement[]> {
    this.loading.set(true);
    this.error.set(null);

    try {
      const formData = new FormData();
      files.forEach((file, index) => {
        formData.append('images', file);
        formData.append(`principale_${index}`, index === 0 ? 'true' : 'false');
      });

      const response = await firstValueFrom(
        this.http.post<ApiResponse<UploadImageResponse[]>>(
          this.LOGEMENT_ENDPOINTS.uploadImages(parseInt(logementId)),
          formData
        )
      );

      if (response.success && response.data) {
        const newImages: ImageLogement[] = response.data.map((img, index) => ({
          url: img.url,
          alt: img.nom,
          type: this.getImageTypeFromMime(img.type),
          isMain: index === 0
        }));

        // Mettre à jour le logement dans le cache local
        this.logementsSignal.update(logements => 
          logements.map(l => {
            if (l.id === logementId) {
              return { ...l, images: [...l.images, ...newImages] };
            }
            return l;
          })
        );

        console.log('✅ Images uploadées avec succès:', newImages.length);
        return newImages;
      } else {
        throw new Error(response.message || 'Erreur lors de l\'upload des images');
      }
    } catch (error) {
      console.error('❌ Erreur upload images:', error);
      this.error.set(this.getErrorMessage(error));
      return [];
    } finally {
      this.loading.set(false);
    }
  }

  /**
   * Supprimer une image d'un logement
   */
  public async deleteImage(logementId: string, imageId: string): Promise<boolean> {
    try {
      const response = await firstValueFrom(
        this.http.delete<ApiResponse<void>>(
          this.LOGEMENT_ENDPOINTS.deleteImage(parseInt(logementId), parseInt(imageId))
        )
      );

      if (response.success) {
        // Mettre à jour le logement dans le cache local
        this.logementsSignal.update(logements => 
          logements.map(l => {
            if (l.id === logementId) {
              return {
                ...l,
                images: l.images.filter((_, index) => index.toString() !== imageId)
              };
            }
            return l;
          })
        );

        console.log('✅ Image supprimée avec succès');
        return true;
      } else {
        throw new Error(response.message || 'Erreur lors de la suppression de l\'image');
      }
    } catch (error) {
      console.error('❌ Erreur suppression image:', error);
      this.error.set(this.getErrorMessage(error));
      return false;
    }
  }

  // ===============================
  // MÉTHODES POUR PROPRIÉTAIRES
  // ===============================

  /**
   * Obtenir les logements du propriétaire connecté
   */
  public async getMyLogements(): Promise<Logement[]> {
    if (!this.authService.isAuthenticated()) {
      throw new Error('Authentification requise');
    }

    this.loading.set(true);
    this.error.set(null);

    try {
      const response = await firstValueFrom(
        this.http.get<ApiResponse<BackendLogement[]>>(
          this.LOGEMENT_ENDPOINTS.getMyLogements
        )
      );

      if (response.success && response.data) {
        const logements = response.data.map(bl => 
          this.mappingService.mapBackendToFrontend(bl)
        );
        
        console.log('✅ Mes logements chargés:', logements.length);
        return logements;
      } else {
        throw new Error(response.message || 'Erreur lors du chargement de vos logements');
      }
    } catch (error) {
      console.error('❌ Erreur chargement mes logements:', error);
      this.error.set(this.getErrorMessage(error));
      return [];
    } finally {
      this.loading.set(false);
    }
  }

  /**
   * Obtenir les statistiques d'un logement
   */
  public async getLogementStats(id: string): Promise<LogementStats | null> {
    try {
      const response = await firstValueFrom(
        this.http.get<ApiResponse<LogementStats>>(
          this.LOGEMENT_ENDPOINTS.getStats(parseInt(id))
        )
      );

      if (response.success && response.data) {
        return response.data;
      }

      return null;
    } catch (error) {
      console.error('❌ Erreur récupération statistiques:', error);
      return null;
    }
  }

  // ===============================
  // MÉTHODES UTILITAIRES PRIVÉES
  // ===============================

  /**
   * Construire les paramètres HTTP pour les filtres
   */
  private buildHttpParams(filters: any): HttpParams {
    let params = new HttpParams();
    
    Object.keys(filters).forEach(key => {
      const value = filters[key];
      if (value !== null && value !== undefined && value !== '') {
        if (Array.isArray(value)) {
          value.forEach(v => params = params.append(key, v.toString()));
        } else {
          params = params.set(key, value.toString());
        }
      }
    });
    
    return params;
  }

  /**
   * Obtenir les IDs des commodités depuis leurs noms (DEPRECATED - utiliser CommoditeService)
   */
  private getCommoditeIds(commoditeNames: string[]): number[] {
    // Utiliser le service commodité dédié
    return this.commoditeService.getCommoditeIdsByNames(commoditeNames);
  }

  /**
   * Déterminer le type d'image depuis le MIME type
   */
  private getImageTypeFromMime(mimeType: string): 'image' | 'video' | 'gif' {
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType === 'image/gif') return 'gif';
    return 'image';
  }

  /**
   * Extraire le message d'erreur
   */
  private getErrorMessage(error: any): string {
    if (error instanceof HttpErrorResponse) {
      if (error.error?.message) {
        return error.error.message;
      }
      
      switch (error.status) {
        case 400:
          return 'Données invalides';
        case 401:
          return 'Authentification requise';
        case 403:
          return 'Accès non autorisé';
        case 404:
          return 'Logement non trouvé';
        case 500:
          return 'Erreur serveur, veuillez réessayer';
        default:
          return 'Erreur de connexion au serveur';
      }
    }
    
    return error?.message || 'Erreur inconnue';
  }

  // ===============================
  // MÉTHODES DE COMPATIBILITÉ
  // ===============================

  /**
   * Méthode de compatibilité pour l'ajout de logement (existante)
   */
  public addLogement(logement: Omit<Logement, 'id' | 'vues' | 'datePublication'>): void {
    const newLogement: Logement = {
      ...logement,
      id: Date.now().toString(),
      vues: 0,
      datePublication: new Date()
    };
    
    this.logementsSignal.update(logements => [...logements, newLogement]);
  }

  /**
   * Méthode de compatibilité pour obtenir un logement par ID (sync)
   */
  public getLogementByIdSync(id: string): Logement | undefined {
    return this.logementsSignal().find(l => l.id === id);
  }

  /**
   * Méthode de compatibilité pour incrémenter les vues (sync)
   */
  public incrementVuesSync(id: string): void {
    this.logementsSignal.update(logements => 
      logements.map(l => l.id === id ? { ...l, vues: l.vues + 1 } : l)
    );
  }
}
