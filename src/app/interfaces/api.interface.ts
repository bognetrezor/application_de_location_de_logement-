// Interface pour les réponses API du backend
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp?: string;
}

// Interface pour les erreurs API
export interface ApiError {
  success: false;
  message: string;
  error?: string;
  timestamp?: string;
}

// ===============================
// INTERFACES D'AUTHENTIFICATION
// ===============================

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  telephone: string;
  type: 'PROPRIETAIRE' | 'LOCATAIRE';  // ✅ CORRECTION: Changé de typeUtilisateur à type
}

export interface AuthResponse {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  typeUtilisateur: 'PROPRIETAIRE' | 'LOCATAIRE';
  forfait: 'GRATUIT' | 'PREMIUM';
  forfaitExpiration?: string;
  dateCreation: string;
  dateModification?: string;
  actif: boolean;
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
}

export interface BackendUser {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  typeUtilisateur: 'PROPRIETAIRE' | 'LOCATAIRE';
  forfait: 'GRATUIT' | 'PREMIUM';
  forfaitExpiration?: string;
  dateCreation: string;
  dateModification: string;
  actif: boolean;
}

// Interface pour le refresh token
export interface RefreshTokenRequest {
  refreshToken: string;
}

// ===============================
// INTERFACES DES LOGEMENTS
// ===============================

// Interface pour les logements côté backend
export interface BackendLogement {
  id: number;
  titre: string;
  description: string;
  type: 'CHAMBRE' | 'STUDIO' | 'APPARTEMENT' | 'MAISON';
  prix: number;
  surface: number;
  nombrePieces: number;
  localisation: BackendLocalisation;
  images: BackendImageLogement[];
  commodites: BackendCommodite[];
  disponible: boolean;
  dateCreation: string;
  dateModification?: string;
  proprietaire: BackendProprietaire;
  vues: number;
  forfait: 'GRATUIT' | 'PREMIUM';
  statut: 'ACTIF' | 'EXPIRE' | 'SUSPENDU';
}

// Interface pour la localisation
export interface BackendLocalisation {
  id: number;
  quartier: string;
  sousQuartier: string;
  ville: string;
  latitude?: number;
  longitude?: number;
}

// Interface pour les images
export interface BackendImageLogement {
  id: number;
  url: string;
  nom: string;
  type: 'IMAGE' | 'VIDEO' | 'GIF';
  principale: boolean;
  ordre: number;
  dateUpload: string;
}

// Interface pour les commodités
export interface BackendCommodite {
  id: number;
  nom: string;
  icone?: string;
  description?: string;
}

// Interface pour le propriétaire dans logement
export interface BackendProprietaire {
  id: number;
  nom: string;
  prenom: string;
  telephone: string;
  email: string;
}

// ===============================
// DTOs POUR CRÉATION/MODIFICATION
// ===============================

// DTO pour créer un logement
export interface CreateLogementDto {
  titre: string;
  description: string;
  type: 'CHAMBRE' | 'STUDIO' | 'APPARTEMENT' | 'MAISON';
  prix: number;
  surface: number;
  nombrePieces: number;
  localisation: CreateLocalisationDto;
  commoditeIds: number[];
  forfait: 'GRATUIT' | 'PREMIUM';
}

// DTO pour créer une localisation
export interface CreateLocalisationDto {
  quartier: string;
  sousQuartier: string;
  ville: string;
  latitude?: number;
  longitude?: number;
}

// DTO pour modifier un logement
export interface UpdateLogementDto extends Partial<CreateLogementDto> {
  id: number;
}

// ===============================
// FILTRES ET RECHERCHE
// ===============================

// Interface pour les filtres de recherche
export interface LogementFilters {
  page?: number;
  size?: number;
  sort?: string;
  direction?: 'ASC' | 'DESC';
  // Filtres métier
  titre?: string;
  type?: 'CHAMBRE' | 'STUDIO' | 'APPARTEMENT' | 'MAISON';
  prixMin?: number;
  prixMax?: number;
  surfaceMin?: number;
  surfaceMax?: number;
  nombrePieces?: number;
  ville?: string;
  quartier?: string;
  sousQuartier?: string;
  commodites?: number[];
  forfait?: 'GRATUIT' | 'PREMIUM';
  disponible?: boolean;
  proprietaireId?: number;
}

// Réponse paginée
export interface PagedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
}

// ===============================
// UPLOAD D'IMAGES
// ===============================

// Réponse upload d'image
export interface UploadImageResponse {
  id: number;
  url: string;
  nom: string;
  type: string;
  taille: number;
  dateUpload: string;
}

// ===============================
// STATISTIQUES LOGEMENT
// ===============================

// Statistiques d'un logement
export interface LogementStats {
  logementId: number;
  vues: number;
  vuesAujourdhui: number;
  vuesSemaine: number;
  vuesMois: number;
  reservations: number;
  reservationsConfirmees: number;
  tauxConversion: number;
  dateCreation: string;
}
