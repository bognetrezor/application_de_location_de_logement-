import { Component, OnInit, signal, computed, ViewChild, ElementRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { LogementService } from '../../services/logement.service';
import { ChatService } from '../../services/chat.service';
import { AuthService } from '../../services/auth.service';
import { ImageManagerService } from '../../services/image-manager.service';
import { Logement } from '../../models/logement.model';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { ReservationAchatComponent } from '../../shared/components/reservation-achat/reservation-achat.component';
import { ChatModalComponent } from '../../shared/components/chat-modal/chat-modal.component';
import { AuthComponent } from '../auth/auth.component';

declare var google: any;

@Component({
  selector: 'app-logement-detail',
  standalone: true,
  imports: [CommonModule, FooterComponent, ReservationAchatComponent, ChatModalComponent, AuthComponent],
  template: `
    <div *ngIf="logement()" class="min-h-screen bg-gray-50">
      <!-- Header simple -->
      <header class="bg-white shadow-sm sticky top-0 z-40">
        <div class="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <button 
            (click)="goBack()"
            class="flex items-center text-gray-600 hover:text-primary-600 transition-colors">
            <i class="fas fa-arrow-left mr-2"></i>
            Retour
          </button>
          <h1 class="text-xl font-bold text-gradient">MonLogement.cm</h1>
        </div>
      </header>
      
      <!-- Contenu principal -->
      <div class="max-w-7xl mx-auto px-4 py-8">
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <!-- Colonne principale -->
          <div class="lg:col-span-2">
            <!-- Galerie d'images -->
            <div class="bg-white rounded-xl shadow-md overflow-hidden mb-6">
              <div class="relative h-96">
                <img 
                  [src]="currentImage().url"
                  [alt]="currentImage().alt"
                  class="w-full h-full object-cover"
                  (error)="onImageError($event)">  
                
                <!-- Navigation images -->
                <button 
                  *ngIf="availableImages().length > 1"
                  (click)="previousImage()"
                  class="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/80 p-2 rounded-full hover:bg-white transition-colors">
                  <i class="fas fa-chevron-left"></i>
                </button>
                
                <button 
                  *ngIf="availableImages().length > 1"
                  (click)="nextImage()"
                  class="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/80 p-2 rounded-full hover:bg-white transition-colors">
                  <i class="fas fa-chevron-right"></i>
                </button>
              </div>
              
              <!-- Miniatures -->
              <div *ngIf="availableImages().length > 1" class="flex gap-2 p-4 overflow-x-auto">
                <img 
                  *ngFor="let image of availableImages(); let i = index"
                  [src]="image.url"
                  [alt]="image.alt"
                  (click)="currentImageIndex.set(i)"
                  (error)="onThumbnailError($event)"
                  [class.ring-2]="currentImageIndex() === i"
                  [class.ring-primary-500]="currentImageIndex() === i"
                  class="w-20 h-20 object-cover rounded-lg cursor-pointer transition-all">
              </div>
            </div>
            
            <!-- Informations détaillées -->
            <div class="bg-white rounded-xl shadow-md p-6">
              <h2 class="text-2xl font-bold text-gray-800 mb-4">{{ logement()!.titre }}</h2>
              
              <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div class="text-center p-4 bg-gray-50 rounded-lg">
                  <i class="fas fa-home text-2xl text-primary-500 mb-2"></i>
                  <p class="text-sm text-gray-600">Type</p>
                  <p class="font-semibold capitalize">{{ logement()!.type }}</p>
                </div>
                <div class="text-center p-4 bg-gray-50 rounded-lg">
                  <i class="fas fa-expand text-2xl text-primary-500 mb-2"></i>
                  <p class="text-sm text-gray-600">Surface</p>
                  <p class="font-semibold">{{ logement()!.surface }}m²</p>
                </div>
                <div class="text-center p-4 bg-gray-50 rounded-lg">
                  <i class="fas fa-door-open text-2xl text-primary-500 mb-2"></i>
                  <p class="text-sm text-gray-600">Pièces</p>
                  <p class="font-semibold">{{ logement()!.nombrePieces }}</p>
                </div>
                <div class="text-center p-4 bg-gray-50 rounded-lg">
                  <i class="fas fa-tag text-2xl text-primary-500 mb-2"></i>
                  <p class="text-sm text-gray-600">Prix</p>
                  <p class="font-semibold">{{ logement()!.prix | number }} FCFA</p>
                </div>
              </div>
              
              <div class="mb-6">
                <h3 class="text-lg font-semibold mb-3">Description</h3>
                <p class="text-gray-700 leading-relaxed">{{ logement()!.description }}</p>
              </div>
              
              <div class="mb-6">
                <h3 class="text-lg font-semibold mb-3">Commodités</h3>
                <div class="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <div *ngFor="let commodite of logement()!.commodites" 
                       class="flex items-center p-3 bg-green-50 rounded-lg">
                    <i class="fas fa-check-circle text-green-500 mr-2"></i>
                    <span class="text-gray-700">{{ commodite }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Colonne latérale -->
          <div class="lg:col-span-1">
            <!-- Carte de localisation -->
            <div class="bg-white rounded-xl shadow-md p-6 mb-6">
              <h3 class="text-lg font-semibold mb-4">Localisation</h3>
              <div class="mb-4">
                <p class="flex items-center text-gray-700 mb-2">
                  <i class="fas fa-map-marker-alt text-primary-500 mr-2"></i>
                  {{ logement()!.localisation.sousQuartier }}
                </p>
                <p class="text-gray-600 ml-6">{{ logement()!.localisation.quartier }}, {{ logement()!.localisation.ville }}</p>
              </div>
              
              <!-- Carte Google Maps -->
              <div class="h-48 bg-gray-200 rounded-lg overflow-hidden">
                <div #googleMap class="w-full h-full"></div>
              </div>
            </div>
            
            <!-- Contact propriétaire -->
            <div class="bg-white rounded-xl shadow-md p-6 sticky top-24">
              <h3 class="text-lg font-semibold mb-4">Contacter le propriétaire</h3>
              
              <button 
                (click)="openChat()"
                type="button"
                class="w-full bg-primary-600 text-white py-3 rounded-lg hover:bg-primary-700 transition-colors flex items-center justify-center">
                <i class="fas fa-comments mr-2"></i>
                Démarrer une conversation
              </button>
              
              <button 
                (click)="openReservation()"
                type="button"
                class="w-full mt-3 bg-emerald-600 text-white py-3 rounded-lg hover:bg-emerald-700 transition-colors flex items-center justify-center font-medium">
                <i class="fas fa-check-circle mr-2"></i>
                Réserver
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Footer -->
      <app-footer></app-footer>
      
      <!-- Dialog Réservation -->
      <app-reservation-achat
        *ngIf="logement() && showReservationDialog()"
        [logement]="logement()!"
        [isVisible]="showReservationDialog()"
        (close)="closeReservationDialog()"
        (reservationCreated)="onReservationCreated($event)">
      </app-reservation-achat>
      
      <!-- Modal Chat -->
      <div *ngIf="showChatModal()" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-2xl h-[80vh] max-h-[600px] overflow-hidden">
          <!-- Header du modal -->
          <div class="flex items-center justify-between p-4 border-b bg-gray-50">
            <h3 class="text-lg font-semibold text-gray-900 flex items-center">
              <i class="fas fa-comments text-blue-600 mr-2"></i>
              Contacter le propriétaire
            </h3>
            <button 
              (click)="closeChatModal()"
              class="p-2 hover:bg-gray-200 rounded-lg transition-colors">
              <i class="fas fa-times text-gray-500"></i>
            </button>
          </div>
          
          <!-- Composant Chat Modal -->
          <div class="h-[calc(100%-64px)]">
            <app-chat-modal
              [logementId]="logement()?.id"
              [logementTitle]="logement()?.titre"
              [proprietaireId]="logement()?.proprietaire?.id"
              [proprietaireName]="logement()?.proprietaire?.nom">
            </app-chat-modal>
          </div>
        </div>
      </div>
      
      <!-- Modal d'authentification -->
      <div *ngIf="showAuthModal()" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
          <!-- Header du modal -->
          <div class="flex items-center justify-between p-4 border-b bg-gray-50 rounded-t-2xl">
            <h3 class="text-lg font-semibold text-gray-900 flex items-center">
              <i class="fas fa-user-circle text-blue-600 mr-2"></i>
              {{ authAction() === 'chat' ? 'Se connecter pour discuter' : 'Se connecter pour réserver' }}
            </h3>
            <button 
              (click)="onAuthCancel()"
              class="p-2 hover:bg-gray-200 rounded-lg transition-colors">
              <i class="fas fa-times text-gray-500"></i>
            </button>
          </div>
          
          <!-- Composant d'authentification -->
          <div class="p-0">
            <app-auth 
              [isEmbedded]="true"
              [forcedUserType]="'locataire'"
              [actionContext]="authAction()"
              (authSuccess)="onAuthSuccess()"
              (authCancel)="onAuthCancel()">
            </app-auth>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Loading state -->
    <div *ngIf="!logement()" class="min-h-screen flex items-center justify-center">
      <div class="text-center">
        <i class="fas fa-spinner fa-spin text-4xl text-primary-600 mb-4"></i>
        <p class="text-gray-600">Chargement...</p>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class LogementDetailComponent implements OnInit {
  @ViewChild('googleMap', { static: false }) googleMapRef!: ElementRef;
  
  logement = signal<Logement | undefined>(undefined);
  currentImageIndex = signal(0);
  showReservationDialog = signal(false);
  showChatModal = signal(false);
  showAuthModal = signal(false);
  authAction = signal<'chat' | 'reservation' | null>(null);
  
  map: any;
  marker: any;
  
  // Service d'images injecté
  private imageManager = inject(ImageManagerService);
  
  // Images disponibles pour la galerie
  availableImages = computed(() => {
    const log = this.logement();
    if (!log) return [];
    return this.imageManager.getAllLogementImages(log);
  });
  
  currentImage = computed(() => {
    const images = this.availableImages();
    if (images.length === 0) {
      const log = this.logement();
      if (!log) return { url: '', alt: '', type: 'image', isMain: true };
      return {
        url: this.imageManager.getLogementMainImage(log),
        alt: `${log.type} - ${log.titre}`,
        type: 'image',
        isMain: true
      };
    }
    const index = this.currentImageIndex();
    return images[Math.min(index, images.length - 1)];
  });
  
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private logementService: LogementService,
    private chatService: ChatService,
    private authService: AuthService
  ) {}
  
  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadLogement(id);
    }
    
    // Vérifier si l'utilisateur revient de l'authentification
    const queryParams = this.route.snapshot.queryParams;
    if (queryParams['authSuccess'] && queryParams['action']) {
      const action = queryParams['action'];
      
      // Attendre un peu pour que l'état utilisateur se mette à jour
      setTimeout(() => {
        if (action === 'chat') {
          this.showChatModal.set(true);
        } else if (action === 'reservation') {
          this.showReservationDialog.set(true);
        }
        
        // Nettoyer l'URL
        this.router.navigate([], {
          relativeTo: this.route,
          queryParams: {},
          replaceUrl: true
        });
      }, 500);
    }
    
    // Initialiser Google Maps
    this.loadGoogleMaps();
  }
  
  async loadLogement(id: string) {
    try {
      const logement = await this.logementService.getLogementById(id);
      this.logement.set(logement || undefined);
      
      // Incrémenter les vues
      if (logement) {
        this.logementService.incrementVues(id);
      }
    } catch (error) {
      console.error('❌ Erreur chargement logement:', error);
      // Rediriger vers la page d'accueil si le logement n'est pas trouvé
      this.router.navigate(['/']);
    }
  }
  
  goBack() {
    this.router.navigate(['/']);
  }
  
  nextImage() {
    const images = this.availableImages();
    if (images.length > 0) {
      this.currentImageIndex.update(i => (i + 1) % images.length);
    }
  }
  
  previousImage() {
    const images = this.availableImages();
    if (images.length > 0) {
      this.currentImageIndex.update(i => i === 0 ? images.length - 1 : i - 1);
    }
  }
  
  /**
   * Gestion des erreurs d'image principale
   */
  onImageError(event: any): void {
    console.warn('Erreur chargement image principale pour logement:', this.logement()?.id);
    
    // Image de fallback
    event.target.src = 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600&h=400&fit=crop&auto=format&q=80';
  }
  
  /**
   * Gestion des erreurs des miniatures
   */
  onThumbnailError(event: any): void {
    console.warn('Erreur chargement miniature');
    
    // Cacher la miniature défaillante
    event.target.style.display = 'none';
  }
  
  openChat() {
    console.log('🔍 openChat() appelée');
    
    // Toujours afficher le modal d'auth (version qui fonctionne)
    console.log('🔑 Affichage du modal d\'authentification');
    this.authAction.set('chat');
    this.showAuthModal.set(true);
    return;
  }
  
  openReservation() {
    console.log('🔍 openReservation() appelée');
    
    // Toujours afficher le modal d'auth (version qui fonctionne)
    console.log('🔑 Affichage du modal d\'authentification');
    this.authAction.set('reservation');
    this.showAuthModal.set(true);
    return;
  }
  
  closeReservationDialog() {
    this.showReservationDialog.set(false);
  }
  
  onReservationCreated(reservation: any) {
    console.log('🎉 Réservation créée depuis la page de détail:', reservation);
    // Ici vous pouvez ajouter la logique pour traiter la réservation
  }
  
  closeChatModal() {
    this.showChatModal.set(false);
  }
  
  // Nouvelles méthodes pour gérer l'authentification modale
  
  proceedWithChat() {
    const log = this.logement();
    const currentUser = this.authService.currentUser();
    
    if (!log) {
      alert('Logement non disponible');
      return;
    }
    
    if (!currentUser) {
      alert('Vous devez être connecté');
      return;
    }
    
    // Vérifier si le propriétaire existe
    if (!log.proprietaire || !log.proprietaire.id) {
      alert('Informations du propriétaire non disponibles');
      return;
    }
    
    // Vérifier si l'utilisateur n'est pas le propriétaire
    if (currentUser.id === log.proprietaire.id) {
      alert('Vous ne pouvez pas vous envoyer un message à vous-même');
      return;
    }
    
    // Ouvrir le modal de chat
    this.showChatModal.set(true);
  }
  
  proceedWithReservation() {
    const log = this.logement();
    const currentUser = this.authService.currentUser();
    
    if (!log) {
      alert('Logement non disponible');
      return;
    }
    
    if (!currentUser) {
      alert('Vous devez être connecté');
      return;
    }
    
    // Ouvrir le dialog de réservation
    this.showReservationDialog.set(true);
  }
  
  onAuthSuccess() {
    console.log('🎉 Authentification réussie!');
    this.showAuthModal.set(false);
    
    const action = this.authAction();
    
    // Attendre un peu pour que l'état utilisateur se mette à jour
    setTimeout(() => {
      if (action === 'chat') {
        this.proceedWithChat();
      } else if (action === 'reservation') {
        this.proceedWithReservation();
      }
      
      // Reset de l'action
      this.authAction.set(null);
    }, 100);
  }
  
  onAuthCancel() {
    console.log('❌ Authentification annulée');
    this.showAuthModal.set(false);
    this.authAction.set(null);
  }
  
  // Méthodes pour Google Maps
  
  loadGoogleMaps() {
    // Attendre que Google Maps soit chargé
    if (typeof google !== 'undefined') {
      this.initializeMap();
    } else {
      // Attendre le chargement de Google Maps
      setTimeout(() => this.loadGoogleMaps(), 100);
    }
  }
  
  initializeMap() {
    const logement = this.logement();
    if (!logement || !this.googleMapRef) {
      return;
    }
    
    // Coordonnées par défaut pour Yañoundé
    let lat = 3.8667;
    let lng = 11.5167;
    
    // Coordonnées spécifiques selon le quartier
    const quartierCoords = this.getQuartierCoordinates(logement.localisation.quartier, logement.localisation.sousQuartier);
    if (quartierCoords) {
      lat = quartierCoords.lat;
      lng = quartierCoords.lng;
    }
    
    const mapOptions = {
      center: { lat: lat, lng: lng },
      zoom: 15,
      disableDefaultUI: true,
      zoomControl: true,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
      styles: [
        {
          featureType: 'poi',
          elementType: 'labels',
          stylers: [{ visibility: 'off' }]
        }
      ]
    };
    
    this.map = new google.maps.Map(this.googleMapRef.nativeElement, mapOptions);
    
    // Ajouter un marqueur
    this.marker = new google.maps.Marker({
      position: { lat: lat, lng: lng },
      map: this.map,
      title: logement.titre,
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 10,
        fillColor: '#3B82F6',
        fillOpacity: 1,
        strokeColor: '#ffffff',
        strokeWeight: 3
      }
    });
    
    // Info window
    const infoWindow = new google.maps.InfoWindow({
      content: `
        <div style="padding: 10px; font-family: Arial, sans-serif; max-width: 200px;">
          <h3 style="margin: 0 0 5px 0; color: #1f2937; font-size: 16px;">${logement.titre}</h3>
          <p style="margin: 0; color: #6b7280; font-size: 14px;">
            <strong>${logement.localisation.sousQuartier}</strong><br>
            ${logement.localisation.quartier}, ${logement.localisation.ville}
          </p>
          <p style="margin: 8px 0 0 0; color: #059669; font-weight: bold; font-size: 15px;">
            ${logement.prix.toLocaleString()} FCFA
          </p>
        </div>
      `
    });
    
    this.marker.addListener('click', () => {
      infoWindow.open(this.map, this.marker);
    });
    
    // Ouvrir l'info window automatiquement
    setTimeout(() => {
      infoWindow.open(this.map, this.marker);
    }, 1000);
  }
  
  getQuartierCoordinates(quartier: string, sousQuartier: string): { lat: number, lng: number } | null {
    // Coordonnées des quartiers de Yañoundé
    const quartierCoords: { [key: string]: { lat: number, lng: number } } = {
      // Mimboman
      'Mimboman': { lat: 3.8833, lng: 11.5333 },
      'Entrée 8': { lat: 3.8833, lng: 11.5333 },
      
      // Nkoabang
      'Nkoabang': { lat: 3.8500, lng: 11.5000 },
      'Carrefour Etoug-Ebe': { lat: 3.8500, lng: 11.5000 },
      
      // Ekounou
      'Ekounou': { lat: 3.8667, lng: 11.5500 },
      'Chapelle Obili': { lat: 3.8667, lng: 11.5500 },
      
      // Autres quartiers
      'Bastos': { lat: 3.8833, lng: 11.5167 },
      'Omnisport': { lat: 3.8667, lng: 11.5167 },
      'Essos': { lat: 3.8500, lng: 11.5167 },
      'Ngousso': { lat: 3.9000, lng: 11.5000 },
      'Emana': { lat: 3.8333, lng: 11.5000 },
      'Mvog-Mbi': { lat: 3.8333, lng: 11.5333 }
    };
    
    return quartierCoords[sousQuartier] || quartierCoords[quartier] || null;
  }
}
