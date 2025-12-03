import { Component, Output, EventEmitter, Input, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';
import { LoginCredentials, RegisterData } from '../../../models/user.model';

@Component({
  selector: 'app-auth-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './auth-modal.component.html',
  styleUrls: ['./auth-modal.component.scss']
})
export class AuthModalComponent {
  @Output() close = new EventEmitter<void>();
  @Output() authSuccess = new EventEmitter<{type: 'login' | 'register', user: any}>();
  @Input() selectedForfait: 'gratuit' | 'payant' = 'gratuit';
  
  private authService = inject(AuthService);
  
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
  
  toggleMode() {
    this.isLoginMode.update(mode => !mode);
    this.errors.set([]);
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
    
    this.errors.set(newErrors);
    return newErrors.length === 0;
  }
  
  validateLoginForm(): boolean {
    const form = this.loginForm();
    const newErrors: string[] = [];
    
    if (!form.email.trim()) newErrors.push('L\'email est requis');
    if (!form.password) newErrors.push('Le mot de passe est requis');
    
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
      const user = this.authService.currentUser();
      if (user) {
        this.authService.updateForfait(this.selectedForfait);
        this.authSuccess.emit({
          type: 'login',
          user
        });
      }
    } else {
      this.errors.set(['Email ou mot de passe incorrect']);
    }
  }
  
  async handleRegister() {
    if (!this.validateRegisterForm()) return;
    
    const form = this.registerForm();
    // Créer un objet RegisterData sans la propriété confirmPassword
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
      const user = this.authService.currentUser();
      if (user) {
        this.authService.updateForfait(this.selectedForfait);
        this.authSuccess.emit({
          type: 'register',
          user
        });
      }
    } else {
      this.errors.set(['Erreur lors de l\'inscription']);
    }
  }
  
  handleGoogleAuth() {
    // Simulation connexion Google
    console.log('Connexion Google...');
    // En production, intégrez l'API Google
    this.authService.login({
      email: 'user@gmail.com',
      password: 'google_auth'
    }).then(success => {
      if (success) {
        const user = this.authService.currentUser();
        if (user) {
          this.authService.updateForfait(this.selectedForfait);
          this.authSuccess.emit({
            type: 'login',
            user
          });
        }
      }
    });
  }
  
  handleAppleAuth() {
    // Simulation connexion Apple
    console.log('Connexion Apple...');
    // En production, intégrez l'API Apple
    this.authService.login({
      email: 'user@icloud.com',
      password: 'apple_auth'
    }).then(success => {
      if (success) {
        const user = this.authService.currentUser();
        if (user) {
          this.authService.updateForfait(this.selectedForfait);
          this.authSuccess.emit({
            type: 'login',
            user
          });
        }
      }
    });
  }
  
  getForfaitDetails() {
    return this.selectedForfait === 'gratuit' 
      ? { name: 'Gratuit', price: '0 FCFA', color: 'green' }
      : { name: 'Premium', price: '5.000 FCFA/mois', color: 'blue' };
  }
}
