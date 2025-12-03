import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-features-section',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './features-section.component.html',
  styleUrls: ['./features-section.component.scss']
})
export class FeaturesSectionComponent {
  
  features = [
    {
      icon: 'location-dot',
      title: 'Recherche par sous-quartier',
      description: 'Trouvez facilement des logements situés dans votre sous-quartier préféré',
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      icon: 'eye',
      title: 'Visites virtuelles',
      description: 'Découvrez les logements grâce à nos visites virtuelles et images animées',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      icon: 'shield-halved',
      title: 'Transactions sécurisées',
      description: 'Notre système vous garantit une transaction sûre et transparente',
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    {
      icon: 'comment-dots',
      title: 'Contact direct',
      description: 'Connectez-vous directement avec les propriétaires pour plus de transparence',
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    }
  ];
}
