import { Component, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-forfait-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <!-- Overlay -->
      <div class="absolute inset-0 bg-black/50" (click)="close.emit()"></div>
      
      <!-- Dialog -->
      <div class="relative bg-white rounded-2xl shadow-2xl max-w-4xl w-full animate-fade-in">
        <!-- Header -->
        <div class="p-6 border-b border-gray-200">
          <div class="flex items-center justify-between">
            <h2 class="text-2xl font-bold text-gray-800">Choisissez votre forfait</h2>
            <button 
              (click)="close.emit()"
              class="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <i class="fas fa-times text-gray-500"></i>
            </button>
          </div>
          <p class="text-gray-600 mt-2">Sélectionnez le forfait qui correspond à vos besoins</p>
        </div>
        
        <!-- Content -->
        <div class="p-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Forfait Gratuit -->
            <div class="border-2 border-gray-200 rounded-xl p-8 hover:border-green-500 transition-all duration-300 cursor-pointer group relative"
                 style="height: 580px;"
                 (click)="onSelectGratuit()">
              
              <!-- Contenu -->
              <div class="text-center mb-6 mt-8">
                <i class="fas fa-gift text-6xl text-green-500 group-hover:scale-110 transition-transform mb-4"></i>
              </div>
              <h3 class="text-2xl font-bold text-center mb-4">Forfait Gratuit</h3>
              <p class="text-4xl font-bold text-center text-green-500 mb-6">0 FCFA</p>
              
              <ul class="space-y-4">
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
              
              <!-- Bouton position absolue -->
              <button class="absolute bottom-8 left-8 right-8 py-4 bg-green-500 text-white rounded-2xl hover:bg-green-600 transition-colors font-bold text-lg">
                Choisir Gratuit
              </button>
            </div>
            
            <!-- Forfait Premium -->
            <div class="border-2 border-gray-200 rounded-xl p-8 hover:border-blue-500 transition-all duration-300 cursor-pointer group relative overflow-hidden"
                 style="height: 580px;"
                 (click)="onSelectPayant()">
              
              <!-- Badge Recommandé -->
              <div class="absolute top-6 right-6 bg-blue-500 text-white px-4 py-2 rounded-full z-10">
                <span class="text-sm font-bold">Recommandé</span>
              </div>
              
              <!-- Contenu -->
              <div class="text-center mb-6 mt-8">
                <i class="fas fa-crown text-6xl text-blue-500 group-hover:scale-110 transition-transform mb-4"></i>
              </div>
              <h3 class="text-2xl font-bold text-center mb-4">Forfait Premium</h3>
              <p class="text-4xl font-bold text-center text-blue-500 mb-6">5.000 FCFA<span class="text-lg font-normal text-gray-500">/mois</span></p>
              
              <ul class="space-y-4">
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
              
              <!-- Bouton position absolue -->
              <button class="absolute bottom-8 left-8 right-8 py-4 bg-blue-500 text-white rounded-2xl hover:bg-blue-600 transition-colors font-bold text-lg">
                Choisir Premium
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      position: fixed;
      inset: 0;
      z-index: 9999;
    }
    
    @keyframes fadeIn {
      from {
        opacity: 0;
        transform: scale(0.9);
      }
      to {
        opacity: 1;
        transform: scale(1);
      }
    }
    
    .animate-fade-in {
      animation: fadeIn 0.3s ease-out;
    }
  `]
})
export class ForfaitDialogComponent {
  @Output() close = new EventEmitter<void>();
  @Output() selectForfait = new EventEmitter<'gratuit' | 'payant'>();
  
  private router = inject(Router);
  
  onSelectGratuit() {
    this.close.emit();
    this.router.navigate(['/auth'], { queryParams: { forfait: 'gratuit' } });
  }
  
  onSelectPayant() {
    this.close.emit();
    this.router.navigate(['/auth'], { queryParams: { forfait: 'payant' } });
  }
}
