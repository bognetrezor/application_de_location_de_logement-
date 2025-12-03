import { Injectable } from '@angular/core';
import { Logement } from '../models/logement.model';

@Injectable({
  providedIn: 'root'
})
export class ImageManagerService {

  /**
   * Obtenir l'image principale d'un logement de manière cohérente
   */
  getLogementMainImage(logement: Logement): string {
    // Si le logement a des images uploadées, utiliser la principale
    if (logement.images && logement.images.length > 0) {
      const mainImage = logement.images.find(img => img.isMain);
      if (mainImage && this.isValidImageUrl(mainImage.url)) {
        return mainImage.url;
      }
      
      // Sinon utiliser la première image valide
      const firstValidImage = logement.images.find(img => this.isValidImageUrl(img.url));
      if (firstValidImage) {
        return firstValidImage.url;
      }
    }

    // Sinon utiliser les images par défaut camerounaises
    return this.getDefaultCameroonImage(logement);
  }

  /**
   * Images par défaut pour les logements camerounais
   */
  getDefaultCameroonImage(logement: Logement): string {
    const imagesByType = {
      'chambre': [
        'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&h=400&fit=crop&auto=format&q=80',
        'https://images.unsplash.com/photo-1540518614846-7eded1e332e7?w=600&h=400&fit=crop&auto=format&q=80',
        'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=600&h=400&fit=crop&auto=format&q=80',
        'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&h=400&fit=crop&auto=format&q=80',
        'https://images.unsplash.com/photo-1566665797739-1674de7a421a?w=600&h=400&fit=crop&auto=format&q=80',
      ],
      'studio': [
        'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&h=400&fit=crop&auto=format&q=80',
        'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600&h=400&fit=crop&auto=format&q=80',
        'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=600&h=400&fit=crop&auto=format&q=80',
        'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=600&h=400&fit=crop&auto=format&q=80',
        'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=600&h=400&fit=crop&auto=format&q=80',
      ],
      'appartement': [
        'https://images.unsplash.com/photo-1567767292278-a4f21aa2d36e?w=600&h=400&fit=crop&auto=format&q=80',
        'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600&h=400&fit=crop&auto=format&q=80',
        'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=600&h=400&fit=crop&auto=format&q=80',
        'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=600&h=400&fit=crop&auto=format&q=80',
        'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=600&h=400&fit=crop&auto=format&q=80',
      ],
      'maison': [
        'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600&h=400&fit=crop&auto=format&q=80',
        'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=600&h=400&fit=crop&auto=format&q=80',
        'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=600&h=400&fit=crop&auto=format&q=80',
        'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=600&h=400&fit=crop&auto=format&q=80',
        'https://images.unsplash.com/photo-1571055107559-3e67626fa8be?w=600&h=400&fit=crop&auto=format&q=80',
      ]
    };

    const detectedType = this.detectType(logement);
    const typeImages = imagesByType[detectedType];
    
    if (typeImages && typeImages.length > 0) {
      const index = this.getStableIndex(logement) % typeImages.length;
      return typeImages[index];
    }

    return 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600&h=400&fit=crop&auto=format&q=80';
  }

  /**
   * Détecter le type de logement
   */
  detectType(logement: Logement): 'chambre' | 'studio' | 'appartement' | 'maison' {
    const text = `${logement.titre || ''} ${logement.type || ''} ${logement.description || ''}`.toLowerCase();
    
    if (text.includes('chambre')) return 'chambre';
    if (text.includes('appartement')) return 'appartement';
    if (text.includes('studio')) return 'studio';
    if (text.includes('maison') || text.includes('villa')) return 'maison';
    
    // Par défaut selon les pièces
    if (logement.nombrePieces === 1 && logement.surface <= 30) return 'studio';
    if (logement.nombrePieces === 1) return 'chambre';
    if (logement.nombrePieces <= 4) return 'appartement';
    return 'maison';
  }

  /**
   * Index stable basé sur l'ID du logement
   */
  getStableIndex(logement: Logement): number {
    if (!logement.id) return 0;
    
    let hash = 0;
    const idStr = logement.id.toString();
    
    for (let i = 0; i < idStr.length; i++) {
      hash = ((hash << 5) - hash) + idStr.charCodeAt(i);
      hash = hash & hash;
    }
    
    return Math.abs(hash);
  }

  /**
   * Vérifier si une URL d'image est valide
   */
  isValidImageUrl(url: string): boolean {
    if (!url || typeof url !== 'string') return false;
    
    // Vérifier que l'URL n'est pas une URL de GIF qui pourrait ne pas marcher
    const lowerUrl = url.toLowerCase();
    if (lowerUrl.includes('giphy.com') || lowerUrl.includes('.gif')) {
      return false; // Ne pas utiliser les GIFs qui peuvent ne pas fonctionner
    }
    
    return url.startsWith('http') || url.startsWith('/assets');
  }

  /**
   * Obtenir toutes les images d'un logement (pour la galerie)
   */
  getAllLogementImages(logement: Logement): Array<{url: string, alt: string, type: string, isMain: boolean}> {
    const images = [];
    
    // Ajouter l'image principale
    const mainImageUrl = this.getLogementMainImage(logement);
    images.push({
      url: mainImageUrl,
      alt: `${logement.type} - ${logement.titre}`,
      type: 'image',
      isMain: true
    });
    
    // Ajouter les autres images uploadées si elles existent et sont valides
    if (logement.images && logement.images.length > 0) {
      logement.images.forEach((img, index) => {
        if (!img.isMain && this.isValidImageUrl(img.url)) {
          images.push({
            url: img.url,
            alt: img.alt || `Image ${index + 1}`,
            type: img.type || 'image',
            isMain: false
          });
        }
      });
    }
    
    return images;
  }
}