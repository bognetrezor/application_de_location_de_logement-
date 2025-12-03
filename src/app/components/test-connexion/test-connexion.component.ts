import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-test-connexion',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h2 class="text-2xl font-bold mb-6 text-center">🔗 Test Connexion Frontend ↔ Backend</h2>
      
      <!-- Informations de connexion -->
      <div class="grid md:grid-cols-2 gap-6 mb-8">
        <div class="bg-blue-50 p-4 rounded-lg">
          <h3 class="font-semibold text-blue-800 mb-2">🎨 Frontend</h3>
          <p><strong>Port:</strong> {{ frontendPort }}</p>
          <p><strong>Status:</strong> <span class="text-green-600">✅ Actif</span></p>
        </div>
        
        <div class="bg-green-50 p-4 rounded-lg">
          <h3 class="font-semibold text-green-800 mb-2">⚙️ Backend</h3>
          <p><strong>URL:</strong> {{ apiUrl }}</p>
          <p><strong>Status:</strong> 
            <span [class]="backendStatus() === 'connected' ? 'text-green-600' : 'text-red-600'">
              {{ backendStatus() === 'connected' ? '✅ Connecté' : '❌ Déconnecté' }}
            </span>
          </p>
        </div>
      </div>
      
      <!-- Test de connexion -->
      <div class="mb-6">
        <button 
          (click)="testBackendConnection()"
          [disabled]="testingConnection()"
          class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg disabled:opacity-50">
          {{ testingConnection() ? '🔄 Test en cours...' : '🧪 Tester la connexion Backend' }}
        </button>
        
        @if (connectionResult()) {
          <div class="mt-4 p-4 rounded-lg" [class]="connectionResult()!.success ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'">
            <p class="font-semibold">{{ connectionResult()!.success ? '✅' : '❌' }} {{ connectionResult()!.message }}</p>
            @if (connectionResult()!.details) {
              <pre class="mt-2 text-sm">{{ connectionResult()!.details | json }}</pre>
            }
          </div>
        }
      </div>
      
      <!-- Test d'authentification -->
      <div class="border-t pt-6">
        <h3 class="text-xl font-semibold mb-4">🔐 Test Authentification</h3>
        
        <div class="grid md:grid-cols-2 gap-6">
          <!-- Connexion -->
          <div class="space-y-4">
            <h4 class="font-medium">Login Test</h4>
            <input 
              [(ngModel)]="loginForm.email" 
              type="email" 
              placeholder="Email"
              class="w-full px-3 py-2 border rounded-lg">
            <input 
              [(ngModel)]="loginForm.password" 
              type="password" 
              placeholder="Mot de passe"
              class="w-full px-3 py-2 border rounded-lg">
            <button 
              (click)="testLogin()"
              [disabled]="authService.loading()"
              class="w-full bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg disabled:opacity-50">
              {{ authService.loading() ? '🔄 Connexion...' : '🔑 Se connecter' }}
            </button>
          </div>
          
          <!-- Inscription -->
          <div class="space-y-4">
            <h4 class="font-medium">Register Test</h4>
            <input 
              [(ngModel)]="registerForm.nom" 
              type="text" 
              placeholder="Nom"
              class="w-full px-3 py-2 border rounded-lg">
            <input 
              [(ngModel)]="registerForm.prenom" 
              type="text" 
              placeholder="Prénom"
              class="w-full px-3 py-2 border rounded-lg">
            <input 
              [(ngModel)]="registerForm.email" 
              type="email" 
              placeholder="Email"
              class="w-full px-3 py-2 border rounded-lg">
            <input 
              [(ngModel)]="registerForm.password" 
              type="password" 
              placeholder="Mot de passe"
              class="w-full px-3 py-2 border rounded-lg">
            <input 
              [(ngModel)]="registerForm.telephone" 
              type="tel" 
              placeholder="Téléphone (+237 6XX XXX XXX)"
              class="w-full px-3 py-2 border rounded-lg">
            <select 
              [(ngModel)]="registerForm.type" 
              class="w-full px-3 py-2 border rounded-lg">
              <option value="proprietaire">Propriétaire</option>
              <option value="locataire">Locataire</option>
            </select>
            <button 
              (click)="testRegister()"
              [disabled]="authService.loading()"
              class="w-full bg-purple-500 hover:bg-purple-600 text-white py-2 rounded-lg disabled:opacity-50">
              {{ authService.loading() ? '🔄 Inscription...' : '📝 S\'inscrire' }}
            </button>
          </div>
        </div>
        
        <!-- Résultats d'authentification -->
        @if (authService.error()) {
          <div class="mt-4 p-4 bg-red-50 text-red-800 rounded-lg">
            <p><strong>❌ Erreur:</strong> {{ authService.error() }}</p>
          </div>
        }
        
        @if (authService.isAuthenticated()) {
          <div class="mt-4 p-4 bg-green-50 text-green-800 rounded-lg">
            <p><strong>✅ Connecté en tant que:</strong> {{ authService.currentUser()?.prenom }} {{ authService.currentUser()?.nom }}</p>
            <p><strong>Email:</strong> {{ authService.currentUser()?.email }}</p>
            <p><strong>Type:</strong> {{ authService.currentUser()?.type }}</p>
            <p><strong>Téléphone:</strong> {{ authService.currentUser()?.telephone }}</p>
            <button 
              (click)="authService.logout()"
              class="mt-2 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg">
              🚪 Se déconnecter
            </button>
          </div>
        }
      </div>
      
      <!-- Debug Info -->
      <div class="border-t mt-6 pt-6">
        <h4 class="font-medium mb-2">🔍 Debug Info</h4>
        <div class="bg-gray-50 p-3 rounded text-sm">
          <p><strong>Dernière requête:</strong> {{ lastRequestInfo() }}</p>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class TestConnexionComponent {
  authService = inject(AuthService);
  
  // Signaux pour l'état
  backendStatus = signal<'connected' | 'disconnected' | 'unknown'>('unknown');
  testingConnection = signal<boolean>(false);
  connectionResult = signal<{success: boolean, message: string, details?: any} | null>(null);
  lastRequestInfo = signal<string>('Aucune requête');
  
  // Configuration
  apiUrl = environment.apiUrl;
  frontendPort = window.location.port || '4200';
  
  // Formulaires de test
  loginForm = {
    email: 'test@example.com',
    password: 'password123'
  };
  
  registerForm = {
    nom: 'TestUser',
    prenom: 'Demo',
    email: 'demo' + Date.now() + '@test.com',  // Email unique
    password: 'password123',
    telephone: '+237 6XX XXX XXX',
    type: 'proprietaire' as 'proprietaire' | 'locataire'
  };
  
  async testBackendConnection() {
    this.testingConnection.set(true);
    this.connectionResult.set(null);
    
    try {
      // Test de connexion avec l'endpoint health
      const response = await fetch(this.apiUrl.replace('/api', '') + '/actuator/health');
      
      if (response.ok) {
        const data = await response.json();
        this.backendStatus.set('connected');
        this.connectionResult.set({
          success: true,
          message: 'Backend accessible et fonctionnel',
          details: data
        });
      } else {
        throw new Error('Status: ' + response.status);
      }
    } catch (error) {
      this.backendStatus.set('disconnected');
      this.connectionResult.set({
        success: false,
        message: 'Impossible de se connecter au backend',
        details: error
      });
    } finally {
      this.testingConnection.set(false);
    }
  }
  
  async testLogin() {
    this.lastRequestInfo.set('Login en cours...');
    const success = await this.authService.login(this.loginForm);
    if (success) {
      this.lastRequestInfo.set('✅ Login réussi');
      console.log('✅ Test de connexion réussi');
    } else {
      this.lastRequestInfo.set('❌ Login échoué');
    }
  }
  
  async testRegister() {
    this.lastRequestInfo.set('Inscription en cours...');
    console.log('📤 Test inscription avec:', this.registerForm);
    
    const success = await this.authService.register(this.registerForm);
    if (success) {
      this.lastRequestInfo.set('✅ Inscription réussie');
      console.log('✅ Test d\'inscription réussi');
      
      // Mettre à jour l'email pour le prochain test
      this.registerForm.email = 'demo' + Date.now() + '@test.com';
      
      // Mettre à jour le formulaire de login avec les nouvelles données
      this.loginForm.email = this.registerForm.email;
      this.loginForm.password = this.registerForm.password;
    } else {
      this.lastRequestInfo.set('❌ Inscription échouée');
    }
  }
}
