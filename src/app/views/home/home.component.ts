import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { HomeController } from '../../controllers/home.controller';
import { LogementCardComponent } from '../../shared/components/logement-card/logement-card.component';
import { SearchBarComponent } from '../../shared/components/search-bar/search-bar.component';
import { ForfaitDialogComponent } from '../../shared/components/forfait-dialog/forfait-dialog.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { HeaderComponent } from '../../shared/components/header/header.component';
import { FeaturesSectionComponent } from '../../shared/components/features-section/features-section.component';
import { ReservationAchatComponent } from '../../shared/components/reservation-achat/reservation-achat.component';
import { PricingSectionComponent } from '../../shared/components/pricing-section/pricing-section.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    LogementCardComponent,
    SearchBarComponent,
    ForfaitDialogComponent,
    FooterComponent,
    HeaderComponent,
    FeaturesSectionComponent,
    ReservationAchatComponent,
    PricingSectionComponent
  ],
  providers: [HomeController],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  controller = inject(HomeController);
  private route = inject(ActivatedRoute);
  
  ngOnInit() {
    // Vérifier si il y a des paramètres de recherche dans l'URL
    this.route.queryParams.subscribe(params => {
      if (params['search']) {
        console.log('🔍 Recherche depuis URL:', params['search']);
        // Appliquer la recherche
        this.controller.searchQuery.set(params['search']);
        this.controller.onSearch();
        
        // Scroll vers les résultats après un délai
        setTimeout(() => {
          this.scrollToResults();
        }, 500);
      }
    });
  }
  
  /**
   * Scroll vers la section des logements
   */
  private scrollToResults(): void {
    const logementsSection = document.querySelector('.logements-section');
    if (logementsSection) {
      logementsSection.scrollIntoView({ behavior: 'smooth' });
    }
  }
}
