import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiResponse, BackendCommodite } from '../interfaces/api.interface';

interface Commodite {
  id: number;
  nom: string;
  icone?: string;
  description?: string;
}

@Injectable({
  providedIn: 'root'
})
export class CommoditeService {
  private http = inject(HttpClient);
  
  // Signal pour stocker les commodités
  private commoditesSignal = signal<Commodite[]>([]);
  
  // API endpoint
  private readonly API_URL = environment.apiUrl;
  private readonly COMMODITE_ENDPOINT = `${this.API_URL}/commodites`;

  constructor() {
    this.loadCommodites();
  }

  /**
   * Charger les commodités depuis le backend
   */
  private async loadCommodites(): Promise<void> {
    try {
      const response = await firstValueFrom(
        this.http.get<ApiResponse<BackendCommodite[]>>(this.COMMODITE_ENDPOINT)
      );

      if (response.success && response.data) {
        const commodites = response.data.map(c => ({
          id: c.id,
          nom: c.nom,
          icone: c.icone,
          description: c.description
        }));
        
        this.commoditesSignal.set(commodites);
        console.log('✅ Commodités chargées:', commodites.length);
      } else {
        throw new Error('Erreur lors du chargement des commodités');
      }
    } catch (error) {
      console.warn('⚠️ Erreur chargement commodités, utilisation des données par défaut:', error);
      this.loadDefaultCommodites();
    }
  }

  /**
   * Charger les commodités par défaut (fallback)
   */
  private loadDefaultCommodites(): void {
    const defaultCommodites: Commodite[] = [
      { id: 1, nom: 'Eau', icone: 'fas fa-tint' },
      { id: 2, nom: 'Électricité', icone: 'fas fa-bolt' },
      { id: 3, nom: 'WiFi', icone: 'fas fa-wifi' },
      { id: 4, nom: 'Parking', icone: 'fas fa-car' },
      { id: 5, nom: 'Sécurité', icone: 'fas fa-shield-alt' },
      { id: 6, nom: 'Cuisine équipée', icone: 'fas fa-utensils' },
      { id: 7, nom: 'Salle de bain privée', icone: 'fas fa-bath' },
      { id: 8, nom: 'Balcon', icone: 'fas fa-building' },
      { id: 9, nom: 'Climatisation', icone: 'fas fa-snowflake' },
      { id: 10, nom: 'Meublé', icone: 'fas fa-couch' }
    ];
    
    this.commoditesSignal.set(defaultCommodites);
  }

  /**
   * Obtenir toutes les commodités
   */
  public getCommodites(): Commodite[] {
    return this.commoditesSignal();
  }

  /**
   * Obtenir les IDs des commodités par leurs noms
   */
  public getCommoditeIdsByNames(names: string[]): number[] {
    const commodites = this.commoditesSignal();
    return names.map(name => {
      const commodite = commodites.find(c => c.nom === name);
      return commodite ? commodite.id : 0;
    }).filter(id => id > 0);
  }

  /**
   * Obtenir les noms des commodités par leurs IDs
   */
  public getCommoditeNamesByIds(ids: number[]): string[] {
    const commodites = this.commoditesSignal();
    return ids.map(id => {
      const commodite = commodites.find(c => c.id === id);
      return commodite ? commodite.nom : '';
    }).filter(name => name !== '');
  }
}
