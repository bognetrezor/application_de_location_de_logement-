import { Component, Input, Output, EventEmitter, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { Logement } from '../../../models/logement.model';
import { ReservationAchat, ReservationAchatForm } from '../../../models/reservation-achat.model';

@Component({
  selector: 'app-reservation-achat',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './reservation-achat.component.html',
  styleUrls: ['./reservation-achat.component.scss']
})
export class ReservationAchatComponent implements OnInit {
  @Input() logement!: Logement;
  @Input() isVisible = false;
  @Output() close = new EventEmitter<void>();
  @Output() reservationCreated = new EventEmitter<ReservationAchat>();

  reservationForm!: FormGroup;
  isSubmitting = signal(false);
  showValidationErrors = signal(false);
  reservationResult = signal<ReservationAchat | null>(null);
  
  // Signals pour la popup de paiement
  showPaiementPopup = signal(false);
  selectedModePaiement = signal<'mtn' | 'orange' | ''>('');
  montantPaiement: number | null = null;
  montantAttendu = signal(0);

  constructor(private formBuilder: FormBuilder) {}

  ngOnInit() {
    this.initializeForm();
  }

  private initializeForm() {
    this.reservationForm = this.formBuilder.group({
      // Informations de l'acheteur
      nomComplet: ['', [Validators.required, Validators.minLength(2)]],
      numeroPaiement: ['', [Validators.required, Validators.pattern(/^[6][0-9]{8}$/)]],
      telephone: ['', [Validators.required, Validators.pattern(/^[+]?[\d\s\-()]{8,15}$/)]],
      
      // Détails de la réservation
      dateReservation: ['', Validators.required],
      dureeEnMois: [6, [Validators.required, Validators.min(1)]],
      modePaiement: ['', Validators.required],
      
      // Validation
      accepteReservation: [false, Validators.requiredTrue]
    });

    // Plus besoin d'observer les changements pour la visite
  }

  get f() {
    return this.reservationForm.controls;
  }

  onBackdropClick(event: Event) {
    if (event.target === event.currentTarget) {
      this.onClose();
    }
  }

  onClose() {
    this.reservationResult.set(null);
    this.close.emit();
  }

  getMinDate(): string {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  }

  onSubmit() {
    this.showValidationErrors.set(true);
    
    // Vérifier que le paiement a été validé
    if (!this.selectedModePaiement() || !this.isPaiementValidated()) {
      alert('Veuillez valider votre mode de paiement avant de continuer.');
      return;
    }
    
    if (this.reservationForm.valid) {
      this.isSubmitting.set(true);
      
      // Simuler un délai de traitement
      setTimeout(() => {
        const formValue: ReservationAchatForm = this.reservationForm.value;
        
        const reservation: ReservationAchat = {
          id: `RES_${Date.now()}`,
          acheteur: {
            nomComplet: formValue.nomComplet,
            numeroPaiement: formValue.numeroPaiement,
            telephone: formValue.telephone
          },
          logement: {
            id: this.logement.id,
            titre: this.logement.titre,
            proprietaireNom: this.logement.proprietaire.nom,
            prix: this.logement.prix
          },
          reservation: {
            dateReservation: new Date(),
            dateReservationSouhaitee: formValue.dateReservation ? new Date(formValue.dateReservation) : undefined,
            dateDebutLocation: formValue.dateReservation ? new Date(formValue.dateReservation) : undefined,
            dateFinLocation: formValue.dateReservation ? new Date(new Date(formValue.dateReservation).setMonth(new Date(formValue.dateReservation).getMonth() + formValue.dureeEnMois)) : undefined,
            dureeEnMois: formValue.dureeEnMois,
            modePaiement: formValue.modePaiement
          },
          messageProprietaire: undefined,
          accepteReservation: formValue.accepteReservation,
          statut: 'en_attente',
          dateCreation: new Date()
        };

        // Afficher le résultat
        this.reservationResult.set(reservation);
        console.log('🎉 Réservation créée:', reservation);
        
        // Émettre l'événement
        this.reservationCreated.emit(reservation);
        
        this.isSubmitting.set(false);
      }, 1500);
    }
  }

  onNewReservation() {
    this.reservationResult.set(null);
    this.reservationForm.reset();
    this.showValidationErrors.set(false);
    this.initializeForm();
  }
  
  // Méthodes pour la popup de paiement
  onModePaiementChange(event: Event) {
    const target = event.target as HTMLSelectElement;
    const value = target.value as 'mtn' | 'orange' | '';
    
    if (value) {
      this.selectedModePaiement.set(value);
      const dureeEnMois = this.reservationForm.get('dureeEnMois')?.value || 6;
      this.montantAttendu.set(this.logement.prix * dureeEnMois);
      this.montantPaiement = null;
      this.showPaiementPopup.set(true);
    }
  }
  
  onPaiementBackdropClick(event: Event) {
    if (event.target === event.currentTarget) {
      this.cancelPaiement();
    }
  }
  
  validateMontant() {
    // La validation se fait automatiquement via le template
  }
  
  isPaiementValidated(): boolean {
    // Le paiement est validé si un mode est sélectionné et que la popup n'est pas affichée
    return this.selectedModePaiement() !== '' && !this.showPaiementPopup();
  }
  
  isPaiementValid(): boolean {
    const dureeEnMois = this.reservationForm.get('dureeEnMois')?.value || 6;
    return this.montantPaiement === (this.logement.prix * dureeEnMois);
  }
  
  confirmPaiement() {
    if (this.isPaiementValid()) {
      this.showPaiementPopup.set(false);
      // Le mode de paiement reste sélectionné dans le formulaire
    }
  }
  
  cancelPaiement() {
    this.showPaiementPopup.set(false);
    this.selectedModePaiement.set('');
    this.montantPaiement = null;
    // Remettre le select à vide
    this.reservationForm.patchValue({ modePaiement: '' });
  }
}
