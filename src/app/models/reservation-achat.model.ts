export interface ReservationAchat {
  id?: string;
  
  // Informations de l'acheteur
  acheteur: {
    nomComplet: string;
    numeroPaiement: string;
    telephone: string;
  };
  
  // Informations du logement
  logement: {
    id: string;
    titre: string;
    proprietaireNom: string;
    prix: number;
  };
  
  // Détails de la réservation
  reservation: {
    dateReservation: Date;           // Date de création de la réservation
    dateReservationSouhaitee?: Date; // Date souhaitée par le client
    dateDebutLocation?: Date;        // Date de début confirmée
    dateFinLocation?: Date;          // Date de fin de location
    dureeEnMois: number;            // Durée (ex: 6, 12 mois)
    modePaiement: 'mtn' | 'orange';
  };
  
  // Informations complémentaires
  messageProprietaire?: string;
  
  // Validation
  accepteReservation: boolean;
  
  // Métadonnées
  statut: 'en_attente' | 'confirme' | 'annule' | 'terminee';
  dateCreation: Date;
}

export interface ReservationAchatForm {
  // Informations de l'acheteur
  nomComplet: string;
  numeroPaiement: string;
  telephone: string;
  
  // Détails de la réservation
  dateReservation: string;
  dureeEnMois: number;
  modePaiement: 'mtn' | 'orange';
  
  // Validation
  accepteReservation: boolean;
}
