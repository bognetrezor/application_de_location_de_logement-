import { Component, Output, EventEmitter, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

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
  
  onChooseGratuit() {
    console.log('Forfait Gratuit sélectionné');
    this.forfaitSelected.emit('gratuit');
  }

  onChoosePremium() {
    console.log('Forfait Premium sélectionné');
    this.forfaitSelected.emit('payant');
  }
}
