export interface Logement {
  id: string;
  titre: string;
  description: string;
  type: 'chambre' | 'studio' | 'appartement' | 'maison';
  prix: number;
  surface: number;
  nombrePieces: number;
  localisation: {
    quartier: string;
    sousQuartier: string;
    ville: string;
    latitude?: number;
    longitude?: number;
  };
  images: ImageLogement[];
  commodites: string[];
  disponible: boolean;
  datePublication: Date;
  proprietaire: {
    id: string;
    nom: string;
    telephone: string;
    email?: string;
  };
  vues: number;
  forfait: 'gratuit' | 'payant';
}

export interface ImageLogement {
  url: string;
  alt: string;
  type: 'image' | 'video' | 'gif';
  isMain: boolean;
}

export interface FiltreRecherche {
  zone?: string;
  taille?: 'petit' | 'moyen' | 'grand';
  nombrePieces?: number;
  prixMin?: number;
  prixMax?: number;
  type?: string;
}
