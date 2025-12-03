import { Component, Output, EventEmitter, Input, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-pricing-section',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pricing-section.component.html',
  styleUrls: ['./pricing-section.component.scss']
})
export class PricingSectionComponent {
  @Output() forfaitSelected = new EventEmitter<'gratuit' | 'payant'>();
  @Input() showInModal = false;
  @Input() showTitle = true;
  @Input() context: 'home' | 'add-logement' | 'modal' = 'home';
  @Input() backgroundColor = 'bg-gray-50';
  
  private router = inject(Router);
  
  // État du composant
  selectedForfait = signal<'gratuit' | 'payant' | null>(null);
  
  onChooseGratuit() {
    console.log('Forfait Gratuit sélectionné');
    this.selectedForfait.set('gratuit');
    // Rediriger vers la page d'authentification avec le forfait gratuit
    this.router.navigate(['/auth'], { queryParams: { forfait: 'gratuit' } });
  }

  onChoosePremium() {
    console.log('Forfait Premium sélectionné');
    this.selectedForfait.set('payant');
    // Rediriger vers la page d'authentification avec le forfait premium
    this.router.navigate(['/auth'], { queryParams: { forfait: 'payant' } });
  }
}
