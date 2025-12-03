import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, map, Observable, of, BehaviorSubject } from 'rxjs';
import { environment } from '../../environments/environment';
import { User, LoginCredentials, RegisterData } from '../models/user.model';
import { 
  ApiResponse, 
  LoginRequest, 
  RegisterRequest, 
  AuthResponse, 
  BackendUser,
  RefreshTokenRequest 
} from '../interfaces/api.interface';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  
  private currentUserSignal = signal<User | null>(null);
  private loadingSignal = signal<boolean>(false);
  private errorSignal = signal<string | null>(null);
  
  // Token storage
  private readonly TOKEN_KEY = 'access_token';
  private readonly REFRESH_TOKEN_KEY = 'refresh_token';
  private readonly USER_KEY = 'current_user';
  
  // Public computed signals
  public currentUser = this.currentUserSignal.asReadonly();
  public isAuthenticated = computed(() => this.currentUserSignal() !== null);
  public isProprietaire = computed(() => {
    const user = this.currentUserSignal();
    return user?.type === 'proprietaire';
  });
  public loading = this.loadingSignal.asReadonly();
  public error = this.errorSignal.asReadonly();
  
  // API endpoints
  private readonly API_URL = environment.apiUrl;
  private readonly AUTH_ENDPOINTS = {
    login: `${this.API_URL}/auth/login`,
    register: `${this.API_URL}/auth/register`,
    refresh: `${this.API_URL}/auth/refresh`,
    logout: `${this.API_URL}/auth/logout`,
    profile: `${this.API_URL}/auth/me`
  };
  
  constructor() {
    this.initializeAuth();
  }
  
  /**
   * Initialiser l'authentification au démarrage
   */
  private initializeAuth(): void {
    const savedUser = localStorage.getItem(this.USER_KEY);
    const token = localStorage.getItem(this.TOKEN_KEY);
    
    if (savedUser && token) {
      try {
        const user = JSON.parse(savedUser);
        this.currentUserSignal.set(user);
        console.log('✅ Utilisateur restauré depuis localStorage');
      } catch (error) {
        console.error('❌ Erreur parsing utilisateur:', error);
        this.clearAuth();
      }
    }
  }
  
  /**
   * Connexion utilisateur
   */
  async login(credentials: LoginCredentials): Promise<boolean> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);
    
    try {
      const loginRequest: LoginRequest = {
        email: credentials.email,
        password: credentials.password
      };
      
      const response = await this.http.post<ApiResponse<AuthResponse>>(
        this.AUTH_ENDPOINTS.login, 
        loginRequest
      ).toPromise();
      
      if (response?.success && response.data) {
        const authData = response.data;
        const user = this.mapBackendUserToFrontend(authData);
        
        // Stocker les tokens et l'utilisateur
        this.storeAuthData(authData, user);
        this.currentUserSignal.set(user);
        
        console.log('✅ Connexion réussie:', user.email);
        return true;
      } else {
        throw new Error(response?.message || 'Erreur de connexion');
      }
      
    } catch (error) {
      console.error('❌ Erreur de connexion:', error);
      const errorMessage = this.getErrorMessage(error);
      this.errorSignal.set(errorMessage);
      return false;
    } finally {
      this.loadingSignal.set(false);
    }
  }
  
  /**
   * Inscription utilisateur
   */
  async register(data: RegisterData): Promise<boolean> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);
    
    try {
      const registerRequest: RegisterRequest = {
        nom: data.nom,
        prenom: data.prenom,
        email: data.email,
        password: data.password,
        telephone: data.telephone || '+237 6XX XXX XXX',  // Valeur par défaut si vide
        type: data.type === 'proprietaire' ? 'PROPRIETAIRE' : 'LOCATAIRE'  // ✅ CORRECTION: type au lieu de typeUtilisateur
      };
      
      console.log('📤 Envoi de la requête d\'inscription:', registerRequest);
      
      const response = await this.http.post<ApiResponse<AuthResponse>>(
        this.AUTH_ENDPOINTS.register,
        registerRequest
      ).toPromise();
      
      if (response?.success && response.data) {
        const authData = response.data;
        const user = this.mapBackendUserToFrontend(authData);
        
        // Stocker les tokens et l'utilisateur
        this.storeAuthData(authData, user);
        this.currentUserSignal.set(user);
        
        console.log('✅ Inscription réussie:', user.email);
        return true;
      } else {
        throw new Error(response?.message || 'Erreur d\'inscription');
      }
      
    } catch (error) {
      console.error('❌ Erreur d\'inscription:', error);
      const errorMessage = this.getErrorMessage(error);
      this.errorSignal.set(errorMessage);
      return false;
    } finally {
      this.loadingSignal.set(false);
    }
  }
  
  /**
   * Déconnexion
   */
  logout(): void {
    // Optionnel: Appeler l'endpoint de logout du backend
    this.http.post(this.AUTH_ENDPOINTS.logout, {}).subscribe({
      next: () => console.log('✅ Logout backend réussi'),
      error: (error) => console.warn('⚠️  Erreur logout backend:', error)
    });
    
    this.clearAuth();
    this.router.navigate(['/']);
    console.log('✅ Déconnexion locale réussie');
  }
  
  /**
   * Rafraîchir le token
   */
  async refreshToken(): Promise<boolean> {
    const refreshToken = localStorage.getItem(this.REFRESH_TOKEN_KEY);
    
    if (!refreshToken) {
      this.clearAuth();
      return false;
    }
    
    try {
      const refreshRequest: RefreshTokenRequest = { refreshToken };
      
      const response = await this.http.post<ApiResponse<AuthResponse>>(
        this.AUTH_ENDPOINTS.refresh,
        refreshRequest
      ).toPromise();
      
      if (response?.success && response.data) {
        const authData = response.data;
        const user = this.mapBackendUserToFrontend(authData);
        
        this.storeAuthData(authData, user);
        this.currentUserSignal.set(user);
        
        console.log('✅ Token rafraîchi avec succès');
        return true;
      } else {
        throw new Error('Échec du refresh token');
      }
      
    } catch (error) {
      console.error('❌ Erreur refresh token:', error);
      this.clearAuth();
      return false;
    }
  }
  
  /**
   * Obtenir le token d'accès
   */
  getAccessToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }
  
  /**
   * Vérifier si le token est valide
   */
  isTokenValid(): boolean {
    const token = this.getAccessToken();
    if (!token) return false;
    
    try {
      // Décoder le JWT pour vérifier l'expiration
      const payload = JSON.parse(atob(token.split('.')[1]));
      const now = Math.floor(Date.now() / 1000);
      return payload.exp > now;
    } catch {
      return false;
    }
  }
  
  /**
   * Mettre à jour le forfait (backend sync)
   */
  updateForfait(forfait: 'gratuit' | 'payant'): void {
    const user = this.currentUserSignal();
    if (user) {
      const updatedUser = { ...user, forfait };
      this.currentUserSignal.set(updatedUser);
      localStorage.setItem(this.USER_KEY, JSON.stringify(updatedUser));
      
      // TODO: Synchroniser avec le backend
      console.log('📝 Forfait mis à jour localement:', forfait);
    }
  }
  
  /**
   * Effacer les données d'authentification
   */
  private clearAuth(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.currentUserSignal.set(null);
    this.errorSignal.set(null);
  }
  
  /**
   * Stocker les données d'authentification
   */
  private storeAuthData(authData: AuthResponse, user: User): void {
    localStorage.setItem(this.TOKEN_KEY, authData.accessToken);
    localStorage.setItem(this.REFRESH_TOKEN_KEY, authData.refreshToken);
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }
  
  /**
   * Mapper l'utilisateur backend vers frontend
   */
  private mapBackendUserToFrontend(authData: AuthResponse): User {
    const mappedUser = {
      id: authData.id.toString(),
      nom: authData.nom,
      prenom: authData.prenom,
      email: authData.email,
      telephone: authData.telephone || '',
      type: authData.typeUtilisateur.toLowerCase() as 'proprietaire' | 'locataire',
      dateInscription: new Date(authData.dateCreation),
      forfait: authData.forfait.toLowerCase() as 'gratuit' | 'payant'
    };
    
    console.log('🔄 Mapping utilisateur backend -> frontend:');
    console.log('📥 Backend:', { typeUtilisateur: authData.typeUtilisateur, forfait: authData.forfait });
    console.log('📤 Frontend:', { type: mappedUser.type, forfait: mappedUser.forfait });
    
    return mappedUser;
  }
  
  /**
   * Extraire le message d'erreur
   */
  private getErrorMessage(error: any): string {
    if (error instanceof HttpErrorResponse) {
      if (error.error?.message) {
        return error.error.message;
      }
      
      switch (error.status) {
        case 401:
          return 'Email ou mot de passe incorrect';
        case 400:
          return 'Données invalides';
        case 409:
          return 'Email déjà utilisé';
        case 500:
          return 'Erreur serveur, veuillez réessayer';
        default:
          return 'Erreur de connexion au serveur';
      }
    }
    
    return error?.message || 'Erreur inconnue';
  }
}
