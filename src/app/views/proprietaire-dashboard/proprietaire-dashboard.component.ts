import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { ChatComponent } from '../../shared/components/chat/chat.component';
import { LogementService } from '../../services/logement.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { ReservationAchat } from '../../models/reservation-achat.model';

@Component({
  selector: 'app-proprietaire-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, FooterComponent, FormsModule, ChatComponent],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Header global fixe -->
      <header class="bg-white shadow-sm border-b sticky top-0 z-50">
        <div class="px-6 py-4">
          <div class="flex justify-between items-center">
            <div class="flex items-center">
              <i class="fas fa-home text-2xl text-primary-600 mr-3"></i>
              <h1 class="text-xl font-semibold text-gray-900">Espace Propriétaire</h1>
            </div>
            <div class="flex items-center space-x-4">
              <span class="text-sm text-gray-600">Bienvenue, {{ proprietaireNom || 'Propriétaire' }}</span>
              <button class="text-gray-500 hover:text-gray-700">
                <i class="fas fa-bell text-lg"></i>
              </button>
            </div>
          </div>
        </div>
      </header>

      <!-- Contenu principal avec sidebar et contenu -->
      <div class="flex min-h-[calc(100vh-80px)]">
        <!-- Sidebar qui défile avec le contenu -->
        <div class="w-1/4 bg-white shadow-sm border-r">
          <div class="p-6 border-b">
            <h2 class="text-lg font-semibold text-gray-900">Menu</h2>
          </div>
          
          <!-- Menu Items -->
          <nav class="p-4">
            <a 
              *ngFor="let item of menuItems" 
              (click)="selectMenuItem(item); $event.preventDefault()"
              [class.bg-blue-600]="selectedMenuItem?.id === item.id"
              [class.text-white]="selectedMenuItem?.id === item.id"
              [class.border-r-3]="selectedMenuItem?.id === item.id"
              [class.border-blue-800]="selectedMenuItem?.id === item.id"
              [class.hover:bg-blue-700]="selectedMenuItem?.id === item.id"
              [class.hover:bg-gray-50]="selectedMenuItem?.id !== item.id"
              [class.hover:text-blue-600]="selectedMenuItem?.id !== item.id"
              class="flex items-center space-x-4 px-6 py-4 text-gray-700 transition-all duration-200 rounded-lg mb-2 group cursor-pointer">
              <i [class]="item.icon + ' text-xl group-hover:scale-110 transition-transform' + (selectedMenuItem?.id === item.id ? ' text-white' : '')"></i>
              <span class="font-medium text-base">{{ item.label }}</span>
            </a>
          </nav>
        </div>

        <!-- Zone de contenu principal -->
        <div class="flex-1 bg-gray-50">
          <!-- Contenu Messages -->
          <div *ngIf="selectedMenuItem?.id === 'messages'" class="p-8">
            <div class="bg-white rounded-lg shadow-sm border overflow-hidden">
              <!-- Header -->
              <div class="p-6 border-b bg-gray-50">
                <h2 class="text-2xl font-bold text-gray-900 flex items-center">
                  <i class="fas fa-envelope text-blue-600 mr-3"></i>
                  Gestion des messages
                </h2>
                <p class="text-gray-600 mt-2">Échangez avec vos locataires et prospects en temps réel</p>
              </div>
              
              <!-- Composant Chat intégré -->
              <div class="h-[600px]">
                <app-chat></app-chat>
              </div>
            </div>
          </div>
          
          <!-- Contenu par défaut (quand aucun menu ou menu autre que ajouter-propriete/mes-reservations/messages) -->
          <div class="p-8" *ngIf="!selectedMenuItem || (selectedMenuItem.id !== 'ajouter-propriete' && selectedMenuItem.id !== 'mes-reservations' && selectedMenuItem.id !== 'messages')">
            <div class="bg-white rounded-lg shadow-sm border min-h-[600px]">
              <div class="p-8 flex flex-col justify-center min-h-[600px]">
                <div class="text-center">
                  <div class="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <i [class]="selectedMenuItem?.icon + ' text-3xl text-blue-600'"></i>
                  </div>
                  <h2 class="text-3xl font-semibold text-gray-900 mb-4">
                    {{ selectedMenuItem?.label || 'Sélectionnez un menu' }}
                  </h2>
                  <p class="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
                    {{ selectedMenuItem?.description || 'Choisissez une option dans le menu de gauche pour commencer.' }}
                  </p>
                  <div class="inline-flex items-center px-6 py-3 bg-blue-50 text-blue-700 rounded-lg">
                    <i class="fas fa-info-circle mr-2"></i>
                    <span class="text-sm font-medium">Interface en cours de développement</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Contenu Mes Réservations -->
          <div *ngIf="selectedMenuItem?.id === 'mes-reservations'" class="p-8">
            <div class="max-w-7xl mx-auto">
              <!-- Header avec statistiques -->
              <div class="mb-8">
                <div class="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                  <div>
                    <h2 class="text-3xl font-bold text-gray-900 mb-2">Mes réservations</h2>
                    <p class="text-gray-600">Gérez vos réservations et suivez les demandes de vos clients</p>
                  </div>
                  <div class="mt-4 md:mt-0">
                    <div class="flex items-center space-x-4">
                      <div class="bg-white rounded-lg shadow px-4 py-2 border">
                        <div class="text-sm text-gray-600">Total</div>
                        <div class="text-2xl font-bold text-gray-900">{{ reservations.length }}</div>
                      </div>
                      <div class="bg-white rounded-lg shadow px-4 py-2 border">
                        <div class="text-sm text-gray-600">Confirmées</div>
                        <div class="text-2xl font-bold text-green-600">{{ getConfirmedCount() }}</div>
                      </div>
                      <div class="bg-white rounded-lg shadow px-4 py-2 border">
                        <div class="text-sm text-gray-600">En attente</div>
                        <div class="text-2xl font-bold text-yellow-600">{{ getPendingCount() }}</div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <!-- Filtres et recherche -->
                <div class="bg-white rounded-lg shadow border p-6 mb-6">
                  <div class="flex flex-col md:flex-row md:items-center md:space-x-4 space-y-4 md:space-y-0">
                    <!-- Recherche -->
                    <div class="flex-1">
                      <div class="relative">
                        <i class="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                        <input
                          type="text"
                          [(ngModel)]="searchTerm"
                          (input)="onSearchChange()"
                          placeholder="Rechercher par ID, nom du client ou bien..."
                          class="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                      </div>
                    </div>
                    
                    <!-- Filtre par statut -->
                    <div class="md:w-48">
                      <select
                        [(ngModel)]="selectedStatus"
                        (change)="onStatusChange()"
                        class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                        <option value="tous">Tous les statuts</option>
                        <option value="en_attente">En attente</option>
                        <option value="confirme">Confirmées</option>
                        <option value="annule">Annulées</option>
                        <option value="terminee">Terminées</option>
                      </select>
                    </div>
                    
                    <!-- Bouton actualiser -->
                    <button
                      (click)="initializeTestReservations()"
                      class="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center">
                      <i class="fas fa-sync-alt mr-2"></i>
                      Actualiser
                    </button>
                  </div>
                </div>
              </div>
              
              <!-- Tableau des réservations -->
              <div class="bg-white rounded-lg shadow border overflow-hidden">
                <div class="overflow-x-auto">
                  <table class="min-w-full divide-y divide-gray-200">
                    <thead class="bg-gray-50">
                      <tr>
                        <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                        <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">BIEN</th>
                        <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">CLIENT</th>
                        <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">DATES</th>
                        <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">MONTANT</th>
                        <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">STATUT</th>
                        <th class="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ACTIONS</th>
                      </tr>
                    </thead>
                    <tbody class="bg-white divide-y divide-gray-200">
                      <tr *ngFor="let reservation of paginatedReservations; let i = index" class="hover:bg-gray-50 transition-colors">
                        <!-- ID -->
                        <td class="px-6 py-4 whitespace-nowrap">
                          <div class="text-sm font-medium text-blue-600">#{{ reservation.id }}</div>
                        </td>
                        
                        <!-- BIEN -->
                        <td class="px-6 py-4 whitespace-nowrap">
                          <div class="text-sm font-medium text-gray-900">{{ reservation.logement.titre }}</div>
                        </td>
                        
                        <!-- CLIENT -->
                        <td class="px-6 py-4 whitespace-nowrap">
                          <div class="flex items-center">
                            <div class="h-10 w-10 rounded-full flex items-center justify-center text-white text-sm font-medium mr-3" 
                                 [ngClass]="getAvatarColor(reservation.acheteur.nomComplet)">
                              {{ getInitials(reservation.acheteur.nomComplet) }}
                            </div>
                            <div>
                              <div class="text-sm font-medium text-gray-900">{{ reservation.acheteur.nomComplet }}</div>
                              <div class="text-sm text-gray-500">{{ reservation.acheteur.telephone }}</div>
                            </div>
                          </div>
                        </td>
                        
                        <!-- DATES -->
                        <td class="px-6 py-4 whitespace-nowrap">
                          <div class="text-sm text-gray-900">
                            {{ reservation.reservation.dateReservation | date:'dd/MM/yyyy' }}
                          </div>
                          <div class="text-sm text-gray-500">
                            au {{ reservation.reservation.dateReservationSouhaitee | date:'dd/MM/yyyy' }}
                          </div>
                        </td>
                        
                        <!-- MONTANT -->
                        <td class="px-6 py-4 whitespace-nowrap">
                          <div class="text-sm font-bold text-gray-900">{{ (reservation.logement.prix * reservation.reservation.dureeEnMois) | number }} FCFA</div>
                        </td>
                        
                        <!-- STATUT -->
                        <td class="px-6 py-4 whitespace-nowrap">
                          <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full" 
                                [ngClass]="getStatusBadgeClass(reservation.statut)">
                            {{ getStatusText(reservation.statut) }}
                          </span>
                        </td>
                        
                        <!-- ACTIONS -->
                        <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div class="flex items-center space-x-2">
                            <!-- Bouton détails -->
                            <button
                              (click)="viewReservationDetails(reservation)"
                              class="text-blue-600 hover:text-blue-900 p-2 rounded-full hover:bg-blue-50 transition-colors"
                              title="Voir les détails">
                              <i class="fas fa-eye"></i>
                            </button>
                            
                            <!-- Menu d'actions -->
                            <div class="relative inline-block text-left">
                              <button
                                class="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-50 transition-colors"
                                title="Plus d'actions">
                                <i class="fas fa-ellipsis-v"></i>
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                      
                      <!-- Message si aucune réservation -->
                      <tr *ngIf="paginatedReservations.length === 0">
                        <td colspan="7" class="px-6 py-12 text-center">
                          <div class="text-gray-500">
                            <i class="fas fa-calendar-times text-4xl mb-4 text-gray-300"></i>
                            <p class="text-lg font-medium mb-2">Aucune réservation trouvée</p>
                            <p class="text-sm">{{ searchTerm || selectedStatus !== 'tous' ? 'Essayez de modifier vos filtres' : 'Vous n\'avez pas encore de réservations' }}</p>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                
                <!-- Pagination -->
                <div *ngIf="totalPages > 1" class="bg-white px-4 py-3 border-t border-gray-200 sm:px-6">
                  <div class="flex items-center justify-between">
                    <div class="flex justify-between flex-1 sm:hidden">
                      <button
                        (click)="goToPage(currentPage - 1)"
                        [disabled]="currentPage === 1"
                        class="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
                        Précédent
                      </button>
                      <button
                        (click)="goToPage(currentPage + 1)"
                        [disabled]="currentPage === totalPages"
                        class="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
                        Suivant
                      </button>
                    </div>
                    <div class="hidden sm:flex sm:items-center sm:justify-between">
                      <div>
                        <p class="text-sm text-gray-700">
                          Affichage de
                          <span class="font-medium">{{ (currentPage - 1) * itemsPerPage + 1 }}</span>
                          à
                          <span class="font-medium">{{ Math.min(currentPage * itemsPerPage, filteredReservations.length) }}</span>
                          sur
                          <span class="font-medium">{{ filteredReservations.length }}</span>
                          résultats
                        </p>
                      </div>
                      <div>
                        <nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                          <button
                            (click)="goToPage(currentPage - 1)"
                            [disabled]="currentPage === 1"
                            class="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
                            <i class="fas fa-chevron-left"></i>
                          </button>
                          
                          <button
                            *ngFor="let page of [].constructor(totalPages); let i = index"
                            (click)="goToPage(i + 1)"
                            [class.bg-blue-50]="currentPage === i + 1"
                            [class.border-blue-500]="currentPage === i + 1"
                            [class.text-blue-600]="currentPage === i + 1"
                            [class.bg-white]="currentPage !== i + 1"
                            [class.border-gray-300]="currentPage !== i + 1"
                            [class.text-gray-500]="currentPage !== i + 1"
                            class="relative inline-flex items-center px-4 py-2 border text-sm font-medium hover:bg-gray-50">
                            {{ i + 1 }}
                          </button>
                          
                          <button
                            (click)="goToPage(currentPage + 1)"
                            [disabled]="currentPage === totalPages"
                            class="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
                            <i class="fas fa-chevron-right"></i>
                          </button>
                        </nav>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Contenu Ajouter Propriété -->
          <div *ngIf="selectedMenuItem?.id === 'ajouter-propriete'" class="p-0">
            <!-- Sélection de forfait -->
            <div *ngIf="showForfaitSelection" class="p-8">
              <div class="mb-6 text-center">
                <p class="text-gray-600">
                  <i class="fas fa-info-circle mr-2 text-primary-500"></i>
                  Sélectionnez d'abord votre forfait pour continuer l'ajout de votre logement
                </p>
              </div>
              
              <!-- Section Pricing -->
              <div class="max-w-4xl mx-auto">
                <!-- Titre de la section -->
                <div class="text-center mb-12">
                  <h2 class="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
                    Choisissez votre forfait
                  </h2>
                  <p class="text-lg text-gray-600">
                    Sélectionnez le forfait qui correspond à vos besoins
                  </p>
                </div>

                <!-- Cartes de forfait -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                  
                  <!-- Forfait Gratuit -->
                  <div class="border-2 border-gray-200 rounded-xl p-8 hover:border-green-500 transition-all duration-300 cursor-pointer group flex flex-col justify-between h-full"
                       (click)="selectForfait('gratuit')">
                    <div class="flex-grow">
                      <div class="text-center mb-6">
                        <i class="fas fa-gift text-6xl text-green-500 group-hover:scale-110 transition-transform mb-4"></i>
                      </div>
                      <h3 class="text-2xl font-bold text-center mb-4">Forfait Gratuit</h3>
                      <p class="text-4xl font-bold text-center text-green-500 mb-6">0 FCFA</p>
                      
                      <ul class="space-y-4 mb-8">
                        <li class="flex items-center">
                          <i class="fas fa-check text-green-500 mr-4 text-lg"></i>
                          <span class="text-gray-700 text-lg">Tous les services pris en charge</span>
                        </li>
                        <li class="flex items-center">
                          <i class="fas fa-check text-green-500 mr-4 text-lg"></i>
                          <span class="text-gray-700 text-lg">10 annonces de propriété</span>
                        </li>
                        <li class="flex items-center">
                          <i class="fas fa-check text-green-500 mr-4 text-lg"></i>
                          <span class="text-gray-700 text-lg">Disponibilité de 30 jours</span>
                        </li>
                        <li class="flex items-center">
                          <i class="fas fa-check text-green-500 mr-4 text-lg"></i>
                          <span class="text-gray-700 text-lg">Propriétés mises en avant</span>
                        </li>
                        <li class="flex items-center">
                          <i class="fas fa-check text-green-500 mr-4 text-lg"></i>
                          <span class="text-gray-700 text-lg">Support complet 24/7</span>
                        </li>
                      </ul>
                    </div>
                    
                    <button class="w-full py-4 bg-green-500 text-white rounded-2xl hover:bg-green-600 transition-colors font-bold text-lg"
                            (click)="$event.stopPropagation(); selectForfait('gratuit')">
                      Choisir Gratuit
                    </button>
                  </div>
                  
                  <!-- Forfait Premium -->
                  <div class="border-2 border-gray-200 rounded-xl p-8 hover:border-blue-500 transition-all duration-300 cursor-pointer group relative overflow-hidden flex flex-col justify-between h-full"
                       (click)="selectForfait('payant')">
                    <!-- Badge Recommandé -->
                    <div class="absolute top-6 right-6 bg-blue-500 text-white px-4 py-2 rounded-full z-10">
                      <span class="text-sm font-bold">Recommandé</span>
                    </div>
                    
                    <div class="flex-grow">
                      <div class="text-center mb-6">
                        <i class="fas fa-crown text-6xl text-blue-500 group-hover:scale-110 transition-transform mb-4"></i>
                      </div>
                      <h3 class="text-2xl font-bold text-center mb-4">Forfait Premium</h3>
                      <p class="text-4xl font-bold text-center text-blue-500 mb-6">5.000 FCFA<span class="text-lg font-normal text-gray-500">/mois</span></p>
                      
                      <ul class="space-y-4 mb-8">
                        <li class="flex items-center">
                          <i class="fas fa-check text-blue-500 mr-4 text-lg"></i>
                          <span class="text-gray-700 text-lg">Tous les services pris en charge</span>
                        </li>
                        <li class="flex items-center">
                          <i class="fas fa-check text-blue-500 mr-4 text-lg"></i>
                          <span class="text-gray-700 text-lg">20 annonces de propriété</span>
                        </li>
                        <li class="flex items-center">
                          <i class="fas fa-check text-blue-500 mr-4 text-lg"></i>
                          <span class="text-gray-700 text-lg">Disponibilité de 60 jours</span>
                        </li>
                        <li class="flex items-center">
                          <i class="fas fa-check text-blue-500 mr-4 text-lg"></i>
                          <span class="text-gray-700 text-lg">Propriétés mises en avant</span>
                        </li>
                        <li class="flex items-center">
                          <i class="fas fa-check text-blue-500 mr-4 text-lg"></i>
                          <span class="text-gray-700 text-lg">Support complet 24/7</span>
                        </li>
                      </ul>
                    </div>
                    
                    <button class="w-full py-4 bg-blue-500 text-white rounded-2xl hover:bg-blue-600 transition-colors font-bold text-lg"
                            (click)="$event.stopPropagation(); selectForfait('payant')">
                      Choisir Premium
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Contenu du formulaire -->
            <div *ngIf="!showForfaitSelection" class="p-8">
              <div class="max-w-3xl mx-auto">
                <!-- Erreurs -->
                <div *ngIf="errors.length > 0" class="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <h3 class="text-red-800 font-semibold mb-2">
                    <i class="fas fa-exclamation-circle mr-2"></i>
                    Veuillez corriger les erreurs suivantes:
                  </h3>
                  <ul class="list-disc list-inside text-red-700">
                    <li *ngFor="let error of errors">{{ error }}</li>
                  </ul>
                </div>
                
                <form (ngSubmit)="onSubmitLogement()" class="bg-white rounded-xl shadow-md p-8 space-y-6">
                  <!-- Informations générales -->
                  <div>
                    <h2 class="text-xl font-bold text-gray-800 mb-4 flex items-center">
                      <i class="fas fa-info-circle text-primary-500 mr-2"></i>
                      Informations générales
                    </h2>
                    
                    <!-- Titre -->
                    <div class="mb-4">
                      <label class="block text-sm font-medium text-gray-700 mb-2">
                        Titre de l'annonce <span class="text-red-500">*</span>
                      </label>
                      <input 
                        type="text"
                        [(ngModel)]="titre"
                        name="titre"
                        placeholder="Ex: Studio moderne à Mimboman"
                        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
                    </div>
                    
                    <!-- Type et prix -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                          Type de logement <span class="text-red-500">*</span>
                        </label>
                        <select 
                          [(ngModel)]="type"
                          name="type"
                          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
                          <option value="chambre">Chambre</option>
                          <option value="studio">Studio</option>
                          <option value="appartement">Appartement</option>
                          <option value="maison">Maison</option>
                        </select>
                      </div>
                      
                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                          Prix mensuel (FCFA) <span class="text-red-500">*</span>
                        </label>
                        <input 
                          type="number"
                          [(ngModel)]="prix"
                          name="prix"
                          placeholder="50000"
                          min="0"
                          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
                      </div>
                    </div>
                    
                    <!-- Surface et pièces -->
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                          Surface (m²) <span class="text-red-500">*</span>
                        </label>
                        <input 
                          type="number"
                          [(ngModel)]="surface"
                          name="surface"
                          placeholder="25"
                          min="1"
                          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
                      </div>
                      
                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                          Nombre de pièces <span class="text-red-500">*</span>
                        </label>
                        <input 
                          type="number"
                          [(ngModel)]="nombrePieces"
                          name="nombrePieces"
                          placeholder="1"
                          min="1"
                          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
                      </div>
                    </div>
                    
                    <!-- Description -->
                    <div>
                      <label class="block text-sm font-medium text-gray-700 mb-2">
                        Description <span class="text-red-500">*</span>
                      </label>
                      <textarea 
                        [(ngModel)]="description"
                        name="description"
                        rows="4"
                        placeholder="Décrivez votre logement en détail..."
                        class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"></textarea>
                    </div>
                  </div>
                  
                  <!-- Localisation -->
                  <div>
                    <h2 class="text-xl font-bold text-gray-800 mb-4 flex items-center">
                      <i class="fas fa-map-marker-alt text-primary-500 mr-2"></i>
                      Localisation
                    </h2>
                    
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                          Ville <span class="text-red-500">*</span>
                        </label>
                        <select 
                          [(ngModel)]="ville"
                          name="ville"
                          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
                          <option value="Yaoundé">Yaoundé</option>
                          <option value="Douala">Douala</option>
                          <option value="Bafoussam">Bafoussam</option>
                          <option value="Bamenda">Bamenda</option>
                        </select>
                      </div>
                      
                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                          Quartier <span class="text-red-500">*</span>
                        </label>
                        <input 
                          type="text"
                          [(ngModel)]="quartier"
                          name="quartier"
                          placeholder="Ex: Mimboman"
                          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
                      </div>
                      
                      <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                          Sous-quartier <span class="text-red-500">*</span>
                        </label>
                        <input 
                          type="text"
                          [(ngModel)]="sousQuartier"
                          name="sousQuartier"
                          placeholder="Ex: Entrée 8"
                          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
                      </div>
                    </div>
                  </div>
                  
                  <!-- Commodités -->
                  <div>
                    <h2 class="text-xl font-bold text-gray-800 mb-4 flex items-center">
                      <i class="fas fa-check-circle text-primary-500 mr-2"></i>
                      Commodités
                    </h2>
                    
                    <div class="grid grid-cols-2 md:grid-cols-3 gap-3">
                      <label 
                        *ngFor="let commodite of commoditesOptions"
                        class="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                        [ngClass]="commodites.includes(commodite) ? 'border-primary-500 bg-primary-50' : 'border-gray-300'">
                        <input 
                          type="checkbox"
                          [checked]="commodites.includes(commodite)"
                          (change)="toggleCommodite(commodite)"
                          class="mr-2 text-primary-600 focus:ring-primary-500">
                        <span [ngClass]="commodites.includes(commodite) ? 'text-primary-700 font-medium' : 'text-gray-700'">
                          {{ commodite }}
                        </span>
                      </label>
                    </div>
                  </div>
                  
                  <!-- Images -->
                  <div>
                    <h2 class="text-xl font-bold text-gray-800 mb-4 flex items-center">
                      <i class="fas fa-camera text-primary-500 mr-2"></i>
                      Photos du logement
                    </h2>
                    
                    <div class="mb-2">
                      <p class="text-sm text-gray-600">
                        <i class="fas fa-info-circle mr-1"></i>
                        {{ selectedForfait === 'gratuit' ? 'Maximum 3 photos' : 'Photos et vidéos illimitées' }}
                      </p>
                    </div>
                    
                    <div class="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary-400 transition-colors">
                      <input 
                        type="file"
                        multiple
                        accept="image/*,video/*"
                        (change)="onImageChange($event)"
                        #fileInput
                        class="hidden">
                      
                      <i class="fas fa-cloud-upload-alt text-4xl text-gray-400 mb-2"></i>
                      <p class="text-gray-600 mb-2">Glissez vos images ici ou</p>
                      <button 
                        type="button"
                        (click)="fileInput.click()"
                        class="px-4 py-2 bg-primary-100 text-primary-700 rounded-lg hover:bg-primary-200 transition-colors">
                        Parcourir
                      </button>
                      
                      <!-- Aperçu des images -->
                      <div *ngIf="images.length > 0" class="mt-4 grid grid-cols-3 gap-2">
                        <div *ngFor="let image of images; let i = index" class="relative">
                          <img 
                            [src]="getImageUrl(image)"
                            class="w-full h-24 object-cover rounded-lg">
                          <span 
                            *ngIf="i === 0"
                            class="absolute top-1 left-1 px-2 py-1 bg-primary-500 text-white text-xs rounded">
                            Principal
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <!-- Boutons d'action -->
                  <div class="flex justify-between pt-6 border-t">
                    <button 
                      type="button"
                      (click)="resetForm()"
                      class="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                      Annuler
                    </button>
                    
                    <button 
                      type="submit"
                      [disabled]="submitting"
                      class="px-8 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center">
                      <i class="fas fa-save mr-2"></i>
                      {{ submitting ? 'Publication...' : 'Publier l\'annonce' }}
                    </button>
                  </div>
                </form>
                
                <!-- Info forfait -->
                <div class="mt-6 p-4 bg-blue-50 rounded-lg">
                  <h3 class="font-semibold text-blue-800 mb-2">
                    <i class="fas fa-info-circle mr-2"></i>
                    Informations sur votre forfait: {{ selectedForfait }}
                  </h3>
                  <div *ngIf="selectedForfait === 'gratuit'">
                    <p class="text-blue-700">Avec le forfait gratuit, votre annonce sera :</p>
                    <ul class="list-disc list-inside text-blue-700 mt-2">
                      <li>Visible pendant 30 jours</li>
                      <li>Limitée à 3 photos maximum</li>
                      <li>Affichée après les annonces premium</li>
                    </ul>
                  </div>
                  <div *ngIf="selectedForfait === 'payant'">
                    <p class="text-blue-700">Avec le forfait Premium, vous bénéficiez de :</p>
                    <ul class="list-disc list-inside text-blue-700 mt-2">
                      <li>Visibilité illimitée</li>
                      <li>Photos et vidéos illimitées</li>
                      <li>Mise en avant de votre annonce</li>
                      <li>Statistiques détaillées</li>
                    </ul>
                  </div>
                  
                  <button 
                    (click)="changeSelectedForfait()"
                    class="mt-3 text-blue-600 hover:text-blue-800 underline text-sm">
                    Changer de forfait
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Footer global -->
      <app-footer></app-footer>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
    
    .text-primary-600 {
      color: #2563eb;
    }
    
    .bg-primary-600 {
      background-color: #2563eb;
    }
  `]
})
export class ProprietaireDashboardComponent {
  selectedMenuItem: any = null;
  
  // Propriétés pour l'ajout de logement
  selectedForfait: string = '';
  showForfaitSelection: boolean = true;
  
  // Données du formulaire
  titre: string = '';
  description: string = '';
  type: 'chambre' | 'studio' | 'appartement' | 'maison' = 'chambre';
  prix: number = 0;
  surface: number = 0;
  nombrePieces: number = 1;
  quartier: string = '';
  sousQuartier: string = '';
  ville: string = 'Yaoundé';
  commodites: string[] = [];
  images: File[] = [];
  
  // Options de commodités
  commoditesOptions = [
    'Eau', 'Électricité', 'WiFi', 'Parking', 'Sécurité',
    'Cuisine équipée', 'Salle de bain privée', 'Balcon',
    'Climatisation', 'Meublé'
  ];
  
  // État de soumission
  submitting: boolean = false;
  errors: string[] = [];
  
  // Données pour les réservations
  reservations: ReservationAchat[] = [];
  filteredReservations: ReservationAchat[] = [];
  searchTerm: string = '';
  selectedStatus: string = 'tous';
  currentPage: number = 1;
  itemsPerPage: number = 10;
  
  // Propriété pour afficher le nom du propriétaire
  proprietaireNom: string = '';

  constructor(
    private router: Router,
    private logementService: LogementService,
    private authService: AuthService
  ) {
    // Vérifier si l'utilisateur est connecté
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/']);
    }
    
    // Initialiser le nom du propriétaire
    this.updateProprietaireNom();
    
    // Récupérer le forfait depuis localStorage s'il existe
    const savedForfait = localStorage.getItem('selectedForfait');
    if (savedForfait) {
      this.selectedForfait = savedForfait;
      this.showForfaitSelection = false;
    }
    
    // Initialiser les données de test pour les réservations
    this.initializeTestReservations();
  }

  menuItems = [
    {
      id: 'profil',
      label: 'Profil',
      icon: 'fas fa-user',
      description: 'Gérez votre profil et vos informations personnelles'
    },
    {
      id: 'messages',
      label: 'Messages',
      icon: 'fas fa-envelope',
      description: 'Échangez avec vos locataires et prospects'
    },
    {
      id: 'mes-proprietes',
      label: 'Mes propriétés',
      icon: 'fas fa-home',
      description: 'Gérez vos biens immobiliers'
    },
    {
      id: 'mes-reservations',
      label: 'Mes réservations',
      icon: 'fas fa-credit-card',
      description: 'Gérez vos réservations et suivez vos clients'
    },
    {
      id: 'ajouter-propriete',
      label: 'Ajouter une propriété',
      icon: 'fas fa-plus-circle',
      description: 'Ajoutez un nouveau bien à votre portfolio'
    },
    {
      id: 'deconnexion',
      label: 'Déconnexion',
      icon: 'fas fa-sign-out-alt',
      description: 'Se déconnecter de votre compte'
    }
  ];

  selectMenuItem(item: any) {
    this.selectedMenuItem = item;
    console.log('Menu sélectionné:', item.label, 'ID:', item.id);
    
    // Reset du formulaire quand on sélectionne "Ajouter une propriété"
    if (item.id === 'ajouter-propriete') {
      this.initializeAddLogementForm();
    }
    
    // Traitement spécial pour la déconnexion
    if (item.id === 'deconnexion') {
      if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
        // Logique de déconnexion ici
        this.authService.logout();
        this.router.navigate(['/']);
      }
      return;
    }
  }
  
  // Méthodes pour l'ajout de logement
  initializeAddLogementForm() {
    // Vérifier si on a déjà un forfait
    const savedForfait = localStorage.getItem('selectedForfait');
    if (savedForfait) {
      this.selectedForfait = savedForfait;
      this.showForfaitSelection = false;
    } else {
      this.showForfaitSelection = true;
    }
  }
  
  selectForfait(forfait: 'gratuit' | 'payant') {
    this.selectedForfait = forfait;
    localStorage.setItem('selectedForfait', forfait);
    this.showForfaitSelection = false;
  }

  changeSelectedForfait() {
    this.showForfaitSelection = true;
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
        this.errors = [`Maximum ${maxImages} images autorisées pour le forfait ${this.selectedForfait}`];
        return;
      }
      
      this.images = files;
    }
  }
  
  getImageUrl(image: File): string {
    return URL.createObjectURL(image);
  }
  
  toggleCommodite(commodite: string) {
    const index = this.commodites.indexOf(commodite);
    
    if (index > -1) {
      this.commodites.splice(index, 1);
    } else {
      this.commodites.push(commodite);
    }
  }
  
  isValidForm(): boolean {
    this.errors = [];
    const errs: string[] = [];
    
    if (!this.titre.trim()) errs.push('Le titre est requis');
    if (!this.description.trim()) errs.push('La description est requise');
    if (this.prix <= 0) errs.push('Le prix doit être supérieur à 0');
    if (this.surface <= 0) errs.push('La surface doit être supérieure à 0');
    if (!this.quartier.trim()) errs.push('Le quartier est requis');
    if (!this.sousQuartier.trim()) errs.push('Le sous-quartier est requis');
    if (this.images.length === 0) errs.push('Au moins une image est requise');
    
    this.errors = errs;
    return errs.length === 0;
  }
  
  async onSubmitLogement() {
    if (!this.isValidForm()) return;
    
    this.submitting = true;
    
    try {
      // Simuler l'upload d'images
      const imageUrls = this.images.map((file, index) => ({
        url: URL.createObjectURL(file),
        alt: `Image ${index + 1}`,
        type: 'image' as const,
        isMain: index === 0
      }));
      
      // Créer le logement
      const user = this.authService.currentUser();
      if (!user) return;
      
      this.logementService.addLogement({
        titre: this.titre,
        description: this.description,
        type: this.type,
        prix: this.prix,
        surface: this.surface,
        nombrePieces: this.nombrePieces,
        localisation: {
          quartier: this.quartier,
          sousQuartier: this.sousQuartier,
          ville: this.ville
        },
        images: imageUrls,
        commodites: this.commodites,
        disponible: true,
        proprietaire: {
          id: user.id,
          nom: `${user.prenom} ${user.nom}`,
          telephone: user.telephone,
          email: user.email
        },
        forfait: this.selectedForfait as 'gratuit' | 'payant'
      });
      
      // Réinitialiser le formulaire
      this.resetForm();
      
      // Message de succès
      alert('Logement ajouté avec succès !');
      
    } catch (error) {
      this.errors = ['Une erreur est survenue lors de l\'ajout du logement'];
    } finally {
      this.submitting = false;
    }
  }
  
  resetForm() {
    this.titre = '';
    this.description = '';
    this.type = 'chambre';
    this.prix = 0;
    this.surface = 0;
    this.nombrePieces = 1;
    this.quartier = '';
    this.sousQuartier = '';
    this.ville = 'Yaoundé';
    this.commodites = [];
    this.images = [];
    this.errors = [];
    this.submitting = false;
  }
  
  // Méthodes pour les réservations
  initializeTestReservations() {
    // Données de test inspirées de votre image
    this.reservations = [
      {
        id: 'RE-4578',
        acheteur: {
          nomComplet: 'Ngono Marie Claire',
          numeroPaiement: '677123456',
          telephone: '+237 677 123 456'
        },
        logement: {
          id: 'LOG001',
          titre: 'Chambre à Mvog-Ada',
          proprietaireNom: 'Propriétaire Test',
          prix: 25000
        },
        reservation: {
          dateReservation: new Date('2023-06-14'),
          dateReservationSouhaitee: new Date('2023-06-19'),
          dateDebutLocation: new Date('2023-06-19'),
          dateFinLocation: new Date('2023-12-19'),
          dureeEnMois: 6,
          modePaiement: 'mtn' as const
        },
        accepteReservation: true,
        statut: 'confirme' as const,
        dateCreation: new Date('2023-06-14')
      },
      {
        id: 'RE-4577',
        acheteur: {
          nomComplet: 'Mballa Jean Pierre',
          numeroPaiement: '695987654',
          telephone: '+237 695 987 654'
        },
        logement: {
          id: 'LOG002',
          titre: 'Studio à New-Bell',
          proprietaireNom: 'Propriétaire Test',
          prix: 35000
        },
        reservation: {
          dateReservation: new Date('2023-06-30'),
          dateReservationSouhaitee: new Date('2023-07-14'),
          dateDebutLocation: new Date('2023-07-14'),
          dateFinLocation: new Date('2024-01-14'),
          dureeEnMois: 6,
          modePaiement: 'orange' as const
        },
        accepteReservation: true,
        statut: 'en_attente' as const,
        dateCreation: new Date('2023-06-30')
      },
      {
        id: 'RE-4576',
        acheteur: {
          nomComplet: 'Fouda Beatrice',
          numeroPaiement: '654321987',
          telephone: '+237 654 321 987'
        },
        logement: {
          id: 'LOG003',
          titre: 'Chambre à Tsinga',
          proprietaireNom: 'Propriétaire Test',
          prix: 20000
        },
        reservation: {
          dateReservation: new Date('2023-06-09'),
          dateReservationSouhaitee: new Date('2023-06-11'),
          dateDebutLocation: new Date('2023-06-11'),
          dateFinLocation: new Date('2023-12-11'),
          dureeEnMois: 6,
          modePaiement: 'mtn' as const
        },
        accepteReservation: true,
        statut: 'annule' as const,
        dateCreation: new Date('2023-06-09')
      },
      {
        id: 'RE-4575',
        acheteur: {
          nomComplet: 'Dongmo Alex Duval',
          numeroPaiement: '677555888',
          telephone: '+237 677 555 888'
        },
        logement: {
          id: 'LOG004',
          titre: 'Studio à Nylon',
          proprietaireNom: 'Propriétaire Test',
          prix: 30000
        },
        reservation: {
          dateReservation: new Date('2023-07-31'),
          dateReservationSouhaitee: new Date('2023-08-06'),
          dateDebutLocation: new Date('2023-08-06'),
          dateFinLocation: new Date('2024-02-06'),
          dureeEnMois: 6,
          modePaiement: 'orange' as const
        },
        accepteReservation: true,
        statut: 'confirme' as const,
        dateCreation: new Date('2023-07-31')
      },
      {
        id: 'RE-4574',
        acheteur: {
          nomComplet: 'Tchounke Rose',
          numeroPaiement: '699111222',
          telephone: '+237 699 111 222'
        },
        logement: {
          id: 'LOG005',
          titre: 'Appartement à Biyem-Assi',
          proprietaireNom: 'Propriétaire Test',
          prix: 45000
        },
        reservation: {
          dateReservation: new Date('2023-09-14'),
          dateReservationSouhaitee: new Date('2023-09-21'),
          dateDebutLocation: new Date('2023-09-21'),
          dateFinLocation: new Date('2024-03-21'),
          dureeEnMois: 6,
          modePaiement: 'mtn' as const
        },
        accepteReservation: true,
        statut: 'terminee' as const,
        dateCreation: new Date('2023-09-14')
      }
    ];
    
    this.filteredReservations = [...this.reservations];
  }
  
  // Méthodes de filtrage et recherche
  onSearchChange() {
    this.filterReservations();
  }
  
  onStatusChange() {
    this.filterReservations();
  }
  
  filterReservations() {
    let filtered = this.reservations;
    
    // Filtrer par statut
    if (this.selectedStatus !== 'tous') {
      filtered = filtered.filter(res => res.statut === this.selectedStatus);
    }
    
    // Filtrer par recherche
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(res =>
        (res.id?.toLowerCase().includes(term)) ||
        res.acheteur.nomComplet.toLowerCase().includes(term) ||
        res.logement.titre.toLowerCase().includes(term)
      );
    }
    
    this.filteredReservations = filtered;
    this.currentPage = 1; // Reset pagination
  }
  
  // Méthodes utilitaires
  getConfirmedCount(): number {
    return this.reservations.filter(r => r.statut === 'confirme').length;
  }
  
  getPendingCount(): number {
    return this.reservations.filter(r => r.statut === 'en_attente').length;
  }
  
  // Méthode pour utiliser Math.min dans le template
  Math = Math;
  
  /**
   * Mettre à jour le nom du propriétaire affiché
   */
  private updateProprietaireNom(): void {
    const currentUser = this.authService.currentUser();
    if (currentUser) {
      this.proprietaireNom = `${currentUser.prenom} ${currentUser.nom}`;
      console.log('✅ Nom du propriétaire mis à jour:', this.proprietaireNom);
    } else {
      this.proprietaireNom = 'Propriétaire';
      console.log('⚠️  Aucun utilisateur connecté, nom par défaut utilisé');
    }
  }
  
  getStatusBadgeClass(statut: string): string {
    switch (statut) {
      case 'confirme': return 'bg-green-100 text-green-800';
      case 'en_attente': return 'bg-yellow-100 text-yellow-800';
      case 'annule': return 'bg-red-100 text-red-800';
      case 'terminee': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }
  
  getStatusText(statut: string): string {
    switch (statut) {
      case 'confirme': return 'Confirmée';
      case 'en_attente': return 'En attente';
      case 'annule': return 'Annulée';
      case 'terminee': return 'Terminée';
      default: return statut;
    }
  }
  
  getAvatarColor(name: string): string {
    const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-yellow-500'];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  }
  
  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }
  
  // Actions sur les réservations
  viewReservationDetails(reservation: ReservationAchat) {
    console.log('Voir détails:', reservation);
    // Implémenter la logique d'affichage des détails
  }
  
  contactClient(reservation: ReservationAchat) {
    console.log('Contacter client:', reservation.acheteur);
    // Implémenter la logique de contact
  }
  
  changeReservationStatus(reservation: ReservationAchat, newStatus: 'confirme' | 'annule') {
    const index = this.reservations.findIndex(r => r.id === reservation.id);
    if (index !== -1) {
      this.reservations[index].statut = newStatus;
      this.filterReservations();
    }
  }
  
  // Pagination
  get totalPages(): number {
    return Math.ceil(this.filteredReservations.length / this.itemsPerPage);
  }
  
  get paginatedReservations(): ReservationAchat[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return this.filteredReservations.slice(start, end);
  }
  
  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }
}