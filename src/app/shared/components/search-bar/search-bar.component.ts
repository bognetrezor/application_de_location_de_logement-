import { Component, Input, Output, EventEmitter, WritableSignal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-search-bar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="glass-effect rounded-2xl p-6 shadow-xl animate-slide-in">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <!-- Zone géographique -->
        <div class="relative">
          <label class="block text-sm font-medium text-gray-700 mb-1">Zone géographique</label>
          <div class="relative">
            <i class="fas fa-map-marker-alt absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
            <input 
              type="text"
              [ngModel]="searchQuery()"
              (ngModelChange)="searchQuery.set($event)"
              placeholder="Ex: Nkoabang, Ekounou..."
              class="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
          </div>
        </div>
        
        <!-- Taille du logement -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Taille</label>
          <select 
            [ngModel]="selectedTaille()"
            (ngModelChange)="selectedTaille.set($event)"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
            <option [value]="null">Toutes tailles</option>
            <option value="petit">Petit (< 30m²)</option>
            <option value="moyen">Moyen (30-60m²)</option>
            <option value="grand">Grand (> 60m²)</option>
          </select>
        </div>
        
        <!-- Nombre de pièces -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Nombre de pièces</label>
          <select 
            [ngModel]="selectedNombrePieces()"
            (ngModelChange)="selectedNombrePieces.set($event ? +$event : null)"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent">
            <option [value]="null">Tous</option>
            <option [value]="1">1 pièce</option>
            <option [value]="2">2 pièces</option>
            <option [value]="3">3 pièces</option>
            <option [value]="4">4+ pièces</option>
          </select>
        </div>
        
        <!-- Boutons -->
        <div class="flex items-end space-x-2">
          <button 
            (click)="search.emit()"
            class="flex-1 bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-all duration-300 hover:shadow-lg transform hover:-translate-y-1">
            <i class="fas fa-search mr-2"></i>
            Rechercher
          </button>
          <button 
            (click)="reset.emit()"
            class="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            title="Réinitialiser">
            <i class="fas fa-redo"></i>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
    
    input, select {
      transition: all 0.3s ease;
    }
    
    input:focus, select:focus {
      transform: translateY(-1px);
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }
    
    .glass-effect {
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.2);
    }
    
    .animate-slide-in {
      animation: slideIn 0.5s ease-out;
    }
    
    @keyframes slideIn {
      from {
        opacity: 0;
        transform: translateY(-20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
  `]
})
export class SearchBarComponent {
  @Input() searchQuery!: WritableSignal<string>;
  @Input() selectedTaille!: WritableSignal<'petit' | 'moyen' | 'grand' | null>;
  @Input() selectedNombrePieces!: WritableSignal<number | null>;
  
  @Output() search = new EventEmitter<void>();
  @Output() reset = new EventEmitter<void>();
}