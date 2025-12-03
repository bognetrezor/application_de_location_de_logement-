import { Injectable, inject } from '@angular/core';
import { Logement, ImageLogement } from '../models/logement.model';
import { 
  BackendLogement, 
  BackendImageLogement,
  CreateLogementDto,
  CreateLocalisationDto
} from '../interfaces/api.interface';
import { CommoditeService } from './commodite.service';

@Injectable({
  providedIn: 'root'
})
export class LogementMappingService {
  private commoditeService = inject(CommoditeService);

  /**
   * Convertir un logement backend vers frontend
   */
  mapBackendToFrontend(backendLogement: BackendLogement): Logement {
    return {
      id: backendLogement.id.toString(),
      titre: backendLogement.titre,
      description: backendLogement.description,
      type: this.mapBackendTypeToFrontend(backendLogement.type),
      prix: backendLogement.prix,
      surface: backendLogement.surface,
      nombrePieces: backendLogement.nombrePieces,
      localisation: {
        quartier: backendLogement.localisation.quartier,
        sousQuartier: backendLogement.localisation.sousQuartier,
        ville: backendLogement.localisation.ville,
        latitude: backendLogement.localisation.latitude,
        longitude: backendLogement.localisation.longitude
      },
      images: this.mapBackendImagesToFrontend(backendLogement.images),
      commodites: backendLogement.commodites.map(c => c.nom),
      disponible: backendLogement.disponible,
      datePublication: new Date(backendLogement.dateCreation),
      proprietaire: {
        id: backendLogement.proprietaire.id.toString(),
        nom: `${backendLogement.proprietaire.prenom} ${backendLogement.proprietaire.nom}`,
        telephone: backendLogement.proprietaire.telephone,
        email: backendLogement.proprietaire.email
      },
      vues: backendLogement.vues,
      forfait: this.mapBackendForfaitToFrontend(backendLogement.forfait)
    };
  }

  /**
   * Convertir un logement frontend vers DTO de création backend
   */
  mapFrontendToCreateDto(
    frontendData: {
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
    }
  ): CreateLogementDto {
    const localisation: CreateLocalisationDto = {
      quartier: frontendData.quartier,
      sousQuartier: frontendData.sousQuartier,
      ville: frontendData.ville
    };

    // Utiliser le service commodité pour obtenir les IDs
    const commoditeIds = this.commoditeService.getCommoditeIdsByNames(frontendData.commodites);

    return {
      titre: frontendData.titre,
      description: frontendData.description,
      type: this.mapFrontendTypeToBackend(frontendData.type),
      prix: frontendData.prix,
      surface: frontendData.surface,
      nombrePieces: frontendData.nombrePieces,
      localisation,
      commoditeIds,
      forfait: this.mapFrontendForfaitToBackend(frontendData.forfait)
    };
  }

  /**
   * Mapper les types de logement backend -> frontend
   */
  private mapBackendTypeToFrontend(backendType: 'CHAMBRE' | 'STUDIO' | 'APPARTEMENT' | 'MAISON'): 'chambre' | 'studio' | 'appartement' | 'maison' {
    const mapping = {
      'CHAMBRE': 'chambre' as const,
      'STUDIO': 'studio' as const,
      'APPARTEMENT': 'appartement' as const,
      'MAISON': 'maison' as const
    };
    return mapping[backendType];
  }

  /**
   * Mapper les types de logement frontend -> backend
   */
  private mapFrontendTypeToBackend(frontendType: 'chambre' | 'studio' | 'appartement' | 'maison'): 'CHAMBRE' | 'STUDIO' | 'APPARTEMENT' | 'MAISON' {
    const mapping = {
      'chambre': 'CHAMBRE' as const,
      'studio': 'STUDIO' as const,
      'appartement': 'APPARTEMENT' as const,
      'maison': 'MAISON' as const
    };
    return mapping[frontendType];
  }

  /**
   * Mapper les forfaits backend -> frontend
   */
  private mapBackendForfaitToFrontend(backendForfait: 'GRATUIT' | 'PREMIUM'): 'gratuit' | 'payant' {
    return backendForfait === 'GRATUIT' ? 'gratuit' : 'payant';
  }

  /**
   * Mapper les forfaits frontend -> backend
   */
  private mapFrontendForfaitToBackend(frontendForfait: 'gratuit' | 'payant'): 'GRATUIT' | 'PREMIUM' {
    return frontendForfait === 'gratuit' ? 'GRATUIT' : 'PREMIUM';
  }

  /**
   * Mapper les images backend -> frontend
   */
  private mapBackendImagesToFrontend(backendImages: BackendImageLogement[]): ImageLogement[] {
    return backendImages
      .sort((a, b) => a.ordre - b.ordre) // Trier par ordre
      .map(img => ({
        url: img.url,
        alt: img.nom,
        type: this.mapBackendImageTypeToFrontend(img.type),
        isMain: img.principale
      }));
  }

  /**
   * Mapper les types d'image backend -> frontend
   */
  private mapBackendImageTypeToFrontend(backendType: 'IMAGE' | 'VIDEO' | 'GIF'): 'image' | 'video' | 'gif' {
    const mapping = {
      'IMAGE': 'image' as const,
      'VIDEO': 'video' as const,
      'GIF': 'gif' as const
    };
    return mapping[backendType];
  }

  /**
   * Créer les paramètres de recherche pour l'API
   */
  mapFrontendFiltersToBackend(frontendFilters: {
    zone?: string;
    taille?: 'petit' | 'moyen' | 'grand';
    nombrePieces?: number;
    prixMin?: number;
    prixMax?: number;
    type?: string;
  }) {
    const backendFilters: any = {
      page: 0,
      size: 20,
      sort: 'dateCreation',
      direction: 'DESC',
      disponible: true
    };

    // Mapper la zone (quartier/sous-quartier)
    if (frontendFilters.zone) {
      backendFilters.quartier = frontendFilters.zone;
      backendFilters.sousQuartier = frontendFilters.zone;
    }

    // Mapper la taille en surface
    if (frontendFilters.taille) {
      switch (frontendFilters.taille) {
        case 'petit':
          backendFilters.surfaceMax = 30;
          break;
        case 'moyen':
          backendFilters.surfaceMin = 30;
          backendFilters.surfaceMax = 60;
          break;
        case 'grand':
          backendFilters.surfaceMin = 60;
          break;
      }
    }

    // Mapper les autres filtres
    if (frontendFilters.nombrePieces) {
      backendFilters.nombrePieces = frontendFilters.nombrePieces;
    }

    if (frontendFilters.prixMin) {
      backendFilters.prixMin = frontendFilters.prixMin;
    }

    if (frontendFilters.prixMax) {
      backendFilters.prixMax = frontendFilters.prixMax;
    }

    if (frontendFilters.type) {
      backendFilters.type = frontendFilters.type.toUpperCase();
    }

    return backendFilters;
  }
}
