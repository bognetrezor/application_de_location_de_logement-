export interface User {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  type: 'proprietaire' | 'locataire';
  dateInscription: Date;
  avatar?: string;
  forfait?: 'gratuit' | 'payant';
  forfaitExpiration?: Date;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  password: string;
  type: 'proprietaire' | 'locataire';
}
