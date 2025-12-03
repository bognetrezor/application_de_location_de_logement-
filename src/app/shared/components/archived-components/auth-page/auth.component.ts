import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { LoginCredentials, RegisterData } from '../../models/user.model';
import { FooterComponent } from '../../shared/components/footer/footer.component';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule, FooterComponent],
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.scss']
})
export class AuthComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  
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
    // Récupérer le forfait depuis les paramètres de la route
    const forfait = this.route.snapshot.queryParams['forfait'];
    if (forfait === 'gratuit' || forfait === 'payant') {
      this.selectedForfait.set(forfait);
    }
  }
  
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
      this.authService.updateForfait(this.selectedForfait());
      // Rediriger vers la page appropriée après connexion
      this.router.navigate(['/']);
    } else {
      this.errors.set(['Email ou mot de passe incorrect']);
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
      // Rediriger vers la page appropriée après inscription
      this.router.navigate(['/']);
    } else {
      this.errors.set(['Erreur lors de l\'inscription']);
    }
  }
  
  handleGoogleAuth() {
    console.log('Connexion Google...');
    this.authService.login({
      email: 'user@gmail.com',
      password: 'google_auth'
    }).then(success => {
      if (success) {
        this.authService.updateForfait(this.selectedForfait());
        this.router.navigate(['/']);
      }
    });
  }
  
  handleAppleAuth() {
    console.log('Connexion Apple...');
    this.authService.login({
      email: 'user@icloud.com',
      password: 'apple_auth'
    }).then(success => {
      if (success) {
        this.authService.updateForfait(this.selectedForfait());
        this.router.navigate(['/']);
      }
    });
  }
  
  getForfaitDetails() {
    return this.selectedForfait() === 'gratuit' 
      ? { name: 'Gratuit', price: '0 FCFA', color: 'green' }
      : { name: 'Premium', price: '5.000 FCFA/mois', color: 'blue' };
  }
  
  goBack() {
    this.router.navigate(['/']);
  }
}
