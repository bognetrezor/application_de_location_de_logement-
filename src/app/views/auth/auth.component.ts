import { Component, signal, inject, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { LoginCredentials, RegisterData } from '../../models/user.model';
import { FooterComponent } from '../../shared/components/footer/footer.component';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule, FooterComponent, RouterLink],
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.scss']
})
export class AuthComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  
  // Nouvelles propriétés pour le mode embedded
  @Input() isEmbedded: boolean = false;
  @Input() forcedUserType: 'locataire' | 'proprietaire' | null = null;
  @Input() actionContext: 'chat' | 'reservation' | null = null;
  @Output() authSuccess = new EventEmitter<void>();
  @Output() authCancel = new EventEmitter<void>();
  
  selectedForfait = signal<'gratuit' | 'payant'>('gratuit');
  isLoginMode = signal(false);
  isLoading = signal(false);
  errors = signal<string[]>([]);
  
  // Formulaire d'inscription
  registerForm = signal<RegisterData & { confirmPassword: string }>({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    password: '',
    confirmPassword: '',
    type: 'locataire'
  });
  
  // Formulaire de connexion
  loginForm = signal<LoginCredentials>({
    email: '',
    password: ''
  });
  
  ngOnInit() {
    // Récupérer le forfait depuis les paramètres de la route (seulement si pas en mode embedded)
    if (!this.isEmbedded) {
      const forfait = this.route.snapshot.queryParams['forfait'];
      if (forfait === 'gratuit' || forfait === 'payant') {
        this.selectedForfait.set(forfait);
      }
      
      // Récupérer le mode (login/register) depuis les paramètres de la route
      const mode = this.route.snapshot.queryParams['mode'];
      if (mode === 'login') {
        this.isLoginMode.set(true);
      }
      
      // Si une action est spécifiée (chat/reservation), forcer le type locataire pour l'inscription
      const action = this.route.snapshot.queryParams['action'];
      if (action === 'chat' || action === 'reservation') {
        this.registerForm.update(form => ({ ...form, type: 'locataire' }));
      }
    }
    
    // En mode embedded, appliquer les paramètres forcés
    if (this.isEmbedded) {
      if (this.forcedUserType) {
        this.registerForm.update(form => ({ ...form, type: this.forcedUserType! }));
      }
    }
  }
  
  toggleMode() {
    this.isLoginMode.update(mode => !mode);
    this.errors.set([]);
    
    // Mettre à jour l'URL sans rechargement de page
    const currentUrl = this.router.url;
    const urlParts = currentUrl.split('?');
    const baseUrl = urlParts[0];
    const params = new URLSearchParams(urlParts[1] || '');
    
    if (this.isLoginMode()) {
      params.set('mode', 'login');
    } else {
      params.delete('mode');
    }
    
    const newUrl = params.toString() ? `${baseUrl}?${params.toString()}` : baseUrl;
    this.router.navigateByUrl(newUrl, { replaceUrl: true });
  }
  
  validateRegisterForm(): boolean {
    const form = this.registerForm();
    const newErrors: string[] = [];
    
    if (!form.nom.trim()) newErrors.push('Le nom est requis');
    if (!form.prenom.trim()) newErrors.push('Le prénom est requis');
    if (!form.email.trim()) newErrors.push('L\'email est requis');
    if (!form.telephone.trim()) newErrors.push('Le téléphone est requis');
    if (!form.password) newErrors.push('Le mot de passe est requis');
    if (form.password.length < 6) newErrors.push('Le mot de passe doit contenir au moins 6 caractères');
    if (form.password !== form.confirmPassword) newErrors.push('Les mots de passe ne correspondent pas');
    
    // Validation email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (form.email && !emailRegex.test(form.email)) newErrors.push('Format d\'email invalide');
    
    // Validation téléphone camerounais
    const phoneRegex = /^(\+237|237)?[26][0-9]{8}$/;
    if (form.telephone && !phoneRegex.test(form.telephone.replace(/\s/g, ''))) {
      newErrors.push('Format de téléphone invalide (ex: +237 6XX XXX XXX)');
    }
    
    this.errors.set(newErrors);
    return newErrors.length === 0;
  }
  
  validateLoginForm(): boolean {
    const form = this.loginForm();
    const newErrors: string[] = [];
    
    if (!form.email.trim()) newErrors.push('L\'email est requis');
    if (!form.password) newErrors.push('Le mot de passe est requis');
    
    // Validation email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (form.email && !emailRegex.test(form.email)) newErrors.push('Format d\'email invalide');
    
    this.errors.set(newErrors);
    return newErrors.length === 0;
  }
  
  async onSubmit() {
    this.isLoading.set(true);
    
    try {
      if (this.isLoginMode()) {
        await this.handleLogin();
      } else {
        await this.handleRegister();
      }
    } finally {
      this.isLoading.set(false);
    }
  }
  
  async handleLogin() {
    if (!this.validateLoginForm()) return;
    
    const success = await this.authService.login(this.loginForm());
    
    if (success) {
      this.authService.updateForfait(this.selectedForfait());
      
      // En mode embedded, émettre l'événement de succès
      if (this.isEmbedded) {
        this.authSuccess.emit();
        return;
      }
      
      // Vérifier s'il faut rediriger vers une action spécifique (mode normal)
      const queryParams = this.route.snapshot.queryParams;
      const action = queryParams['action'];
      const returnUrl = queryParams['returnUrl'];
      
      if (action && returnUrl) {
        // Rediriger vers la page d'origine avec le succès d'auth
        this.router.navigate([returnUrl], {
          queryParams: {
            authSuccess: 'true',
            action: action
          }
        });
        return;
      }
      
      // Comportement normal - utiliser les données du service d'authentification
      const currentUser = this.authService.currentUser();
      
      if (currentUser?.type === 'proprietaire') {
        console.log('🏠 Redirection vers dashboard propriétaire');
        this.router.navigate(['/proprietaire-dashboard']);
      } else {
        console.log('🏡 Redirection vers page d\'accueil');
        this.router.navigate(['/']);
      }
    } else {
      const authError = this.authService.error();
      this.errors.set([authError || 'Email ou mot de passe incorrect']);
    }
  }
  
  async handleRegister() {
    if (!this.validateRegisterForm()) return;
    
    const form = this.registerForm();
    const registerData: RegisterData = {
      nom: form.nom,
      prenom: form.prenom,
      email: form.email,
      telephone: form.telephone,
      password: form.password,
      type: form.type
    };
    
    const success = await this.authService.register(registerData);
    
    if (success) {
      this.authService.updateForfait(this.selectedForfait());
      
      // En mode embedded, émettre l'événement de succès
      if (this.isEmbedded) {
        this.authSuccess.emit();
        return;
      }
      
      // Vérifier s'il faut rediriger vers une action spécifique (mode normal)
      const queryParams = this.route.snapshot.queryParams;
      const action = queryParams['action'];
      const returnUrl = queryParams['returnUrl'];
      
      if (action && returnUrl && form.type === 'locataire') {
        // Rediriger vers la page d'origine avec le succès d'auth
        this.router.navigate([returnUrl], {
          queryParams: {
            authSuccess: 'true',
            action: action
          }
        });
        return;
      }
      
      // Comportement normal - utiliser les données du service d'authentification
      const currentUser = this.authService.currentUser();
      
      if (currentUser?.type === 'proprietaire') {
        console.log('🏠 Inscription réussie - Redirection vers dashboard propriétaire');
        this.router.navigate(['/proprietaire-dashboard']);
      } else {
        console.log('🏡 Inscription réussie - Redirection vers page d\'accueil');
        this.router.navigate(['/']);
      }
    } else {
      const authError = this.authService.error();
      this.errors.set([authError || 'Erreur lors de l\'inscription. Cet email est peut-être déjà utilisé.']);
    }
  }
  
  // Méthode supprimée - utilisation directe du service d'authentification
  
  handleGoogleAuth() {
    console.log('Connexion Google...');
    this.isLoading.set(true);
    
    // Simulation connexion Google
    setTimeout(() => {
      this.authService.login({
        email: 'user@gmail.com',
        password: 'google_auth'
      }).then(success => {
        if (success) {
          this.authService.updateForfait(this.selectedForfait());
          
          // En mode embedded, émettre l'événement de succès
          if (this.isEmbedded) {
            this.authSuccess.emit();
            this.isLoading.set(false);
            return;
          }
          
          // Vérifier s'il faut rediriger vers une action spécifique
          const queryParams = this.route.snapshot.queryParams;
          const action = queryParams['action'];
          const returnUrl = queryParams['returnUrl'];
          
          if (action && returnUrl) {
            // Rediriger vers la page d'origine avec le succès d'auth
            this.router.navigate([returnUrl], {
              queryParams: {
                authSuccess: 'true',
                action: action
              }
            });
          } else {
            // Redirection basée sur le type d'utilisateur
            const currentUser = this.authService.currentUser();
            if (currentUser?.type === 'proprietaire') {
              console.log('🏠 Connexion Google - Redirection vers dashboard propriétaire');
              this.router.navigate(['/proprietaire-dashboard']);
            } else {
              console.log('🏡 Connexion Google - Redirection vers page d\'accueil');
              this.router.navigate(['/']);
            }
          }
        } else {
          this.errors.set(['Erreur lors de la connexion avec Google']);
        }
        this.isLoading.set(false);
      });
    }, 1000);
  }
  
  handleAppleAuth() {
    console.log('Connexion Apple...');
    this.isLoading.set(true);
    
    // Simulation connexion Apple
    setTimeout(() => {
      this.authService.login({
        email: 'user@icloud.com',
        password: 'apple_auth'
      }).then(success => {
        if (success) {
          this.authService.updateForfait(this.selectedForfait());
          
          // En mode embedded, émettre l'événement de succès
          if (this.isEmbedded) {
            this.authSuccess.emit();
            this.isLoading.set(false);
            return;
          }
          
          // Vérifier s'il faut rediriger vers une action spécifique
          const queryParams = this.route.snapshot.queryParams;
          const action = queryParams['action'];
          const returnUrl = queryParams['returnUrl'];
          
          if (action && returnUrl) {
            // Rediriger vers la page d'origine avec le succès d'auth
            this.router.navigate([returnUrl], {
              queryParams: {
                authSuccess: 'true',
                action: action
              }
            });
          } else {
            // Redirection basée sur le type d'utilisateur
            const currentUser = this.authService.currentUser();
            if (currentUser?.type === 'proprietaire') {
              console.log('🏠 Connexion Apple - Redirection vers dashboard propriétaire');
              this.router.navigate(['/proprietaire-dashboard']);
            } else {
              console.log('🏡 Connexion Apple - Redirection vers page d\'accueil');
              this.router.navigate(['/']);
            }
          }
        } else {
          this.errors.set(['Erreur lors de la connexion avec Apple']);
        }
        this.isLoading.set(false);
      });
    }, 1000);
  }
  
  getForfaitDetails() {
    return this.selectedForfait() === 'gratuit' 
      ? { name: 'Gratuit', price: '0 FCFA', color: 'green' }
      : { name: 'Premium', price: '5.000 FCFA/mois', color: 'blue' };
  }
  
  getActionDetails() {
    // En mode embedded, utiliser le contexte fourni
    if (this.isEmbedded && this.actionContext) {
      if (this.actionContext === 'chat') {
        return {
          title: 'Pour contacter le propriétaire',
          description: 'Vous serez inscrit en tant que locataire pour pouvoir démarrer une conversation',
          icon: 'fa-comments',
          color: 'blue'
        };
      } else if (this.actionContext === 'reservation') {
        return {
          title: 'Pour réserver ce logement',
          description: 'Vous serez inscrit en tant que locataire pour effectuer la réservation',
          icon: 'fa-calendar-check',
          color: 'green'
        };
      }
    }
    
    // Mode normal - utiliser les paramètres de route
    const action = this.route.snapshot.queryParams['action'];
    if (action === 'chat') {
      return {
        title: 'Pour contacter le propriétaire',
        description: 'Vous serez inscrit en tant que locataire pour pouvoir démarrer une conversation',
        icon: 'fa-comments',
        color: 'blue'
      };
    } else if (action === 'reservation') {
      return {
        title: 'Pour réserver ce logement',
        description: 'Vous serez inscrit en tant que locataire pour effectuer la réservation',
        icon: 'fa-calendar-check',
        color: 'green'
      };
    }
    return null;
  }
  
  goBack() {
    if (this.isEmbedded) {
      this.authCancel.emit();
    } else {
      this.router.navigate(['/']);
    }
  }
}
