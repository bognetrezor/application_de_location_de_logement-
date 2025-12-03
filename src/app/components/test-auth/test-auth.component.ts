import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-test-auth',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-gray-100 p-8">
      <div class="max-w-4xl mx-auto">
        <h1 class="text-3xl font-bold text-gray-800 mb-8">🧪 Test de l'Authentification</h1>
        
        <!-- Statut de connexion -->
        <div class="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 class="text-xl font-semibold text-gray-700 mb-4">📊 Statut Actuel</h2>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="bg-gray-50 p-4 rounded">
              <p class="font-medium text-gray-600">Connecté:</p>
              <p class="text-lg" [class]="authService.isAuthenticated() ? 'text-green-600' : 'text-red-600'">
                {{ authService.isAuthenticated() ? '✅ Oui' : '❌ Non' }}
              </p>
            </div>
            
            <div class="bg-gray-50 p-4 rounded" *ngIf="authService.currentUser()">
              <p class="font-medium text-gray-600">Type d'utilisateur:</p>
              <p class="text-lg font-semibold" 
                 [class]="authService.currentUser()?.type === 'proprietaire' ? 'text-blue-600' : 'text-green-600'">
                {{ authService.currentUser()?.type === 'proprietaire' ? '🏠 Propriétaire' : '🏡 Locataire' }}
              </p>
            </div>
          </div>
          
          <div *ngIf="authService.currentUser()" class="mt-4 bg-blue-50 p-4 rounded">
            <h3 class="font-medium text-blue-800 mb-2">👤 Informations utilisateur:</h3>
            <pre class="text-sm text-blue-700">{{ formatUser(authService.currentUser()) }}</pre>
          </div>
        </div>
        
        <!-- Tests rapides -->
        <div class="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 class="text-xl font-semibold text-gray-700 mb-4">⚡ Tests Rapides</h2>
          
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <!-- Test Propriétaire -->
            <div class="border rounded-lg p-4">
              <h3 class="font-medium text-gray-800 mb-3">🏠 Test Propriétaire</h3>
              <button 
                class="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 transition-colors"
                (click)="testProprietaire()"
                [disabled]="authService.loading()">
                {{ authService.loading() ? 'Connexion...' : 'Se connecter' }}
              </button>
              <p class="text-xs text-gray-500 mt-2">Email: proprietaire&#64;test.com</p>
            </div>
            
            <!-- Test Locataire -->
            <div class="border rounded-lg p-4">
              <h3 class="font-medium text-gray-800 mb-3">🏡 Test Locataire</h3>
              <button 
                class="w-full bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700 transition-colors"
                (click)="testLocataire()"
                [disabled]="authService.loading()">
                {{ authService.loading() ? 'Connexion...' : 'Se connecter' }}
              </button>
              <p class="text-xs text-gray-500 mt-2">Email: locataire&#64;test.com</p>
            </div>
            
            <!-- Déconnexion -->
            <div class="border rounded-lg p-4">
              <h3 class="font-medium text-gray-800 mb-3">🚪 Déconnexion</h3>
              <button 
                class="w-full bg-red-600 text-white py-2 px-4 rounded hover:bg-red-700 transition-colors"
                (click)="logout()"
                [disabled]="!authService.isAuthenticated()">
                Se déconnecter
              </button>
              <p class="text-xs text-gray-500 mt-2">Effacer la session</p>
            </div>
          </div>
        </div>
        
        <!-- Historique des actions -->
        <div class="bg-white rounded-lg shadow-md p-6">
          <h2 class="text-xl font-semibold text-gray-700 mb-4">📝 Historique des Actions</h2>
          
          <div class="space-y-2 max-h-60 overflow-y-auto">
            <div *ngFor="let log of actionLogs; trackBy: trackByIndex" 
                 class="text-sm p-2 rounded"
                 [class]="getLogClass(log.type)">
              <span class="font-mono text-xs text-gray-500">{{ log.timestamp }}</span>
              <span class="ml-2">{{ log.message }}</span>
            </div>
            
            <div *ngIf="actionLogs.length === 0" class="text-gray-500 text-center py-4">
              Aucune action effectuée
            </div>
          </div>
          
          <button 
            class="mt-4 text-sm text-gray-600 hover:text-gray-800"
            (click)="clearLogs()">
            🗑️ Vider l'historique
          </button>
        </div>
        
        <!-- Navigation -->
        <div class="mt-8 text-center">
          <button 
            (click)="goHome()"
            class="text-blue-600 hover:text-blue-800 mr-4 bg-transparent border-none cursor-pointer">
            🏠 Retour à l'accueil
          </button>
          <button 
            (click)="goAuth()"
            class="text-green-600 hover:text-green-800 bg-transparent border-none cursor-pointer">
            🔐 Page d'authentification
          </button>
        </div>
      </div>
    </div>
  `
})
export class TestAuthComponent {
  authService = inject(AuthService);
  private router = inject(Router);
  
  actionLogs: Array<{timestamp: string, message: string, type: 'info' | 'success' | 'error'}> = [];
  
  async testProprietaire() {
    this.addLog('info', '🏠 Test de connexion propriétaire...');
    
    const success = await this.authService.login({
      email: 'proprietaire@test.com',
      password: 'test123'
    });
    
    if (success) {
      const user = this.authService.currentUser();
      this.addLog('success', `✅ Connexion réussie en tant que ${user?.type}`);
      this.addLog('info', `🔄 Type détecté: ${user?.type}`);
      
      if (user?.type === 'proprietaire') {
        this.addLog('success', '🎯 Redirection vers dashboard propriétaire attendue');
      } else {
        this.addLog('error', '❌ Type utilisateur incorrect - devrait être propriétaire');
      }
    } else {
      const error = this.authService.error();
      this.addLog('error', `❌ Échec de connexion: ${error}`);
    }
  }
  
  async testLocataire() {
    this.addLog('info', '🏡 Test de connexion locataire...');
    
    const success = await this.authService.login({
      email: 'locataire@test.com',
      password: 'test123'
    });
    
    if (success) {
      const user = this.authService.currentUser();
      this.addLog('success', `✅ Connexion réussie en tant que ${user?.type}`);
      this.addLog('info', `🔄 Type détecté: ${user?.type}`);
      
      if (user?.type === 'locataire') {
        this.addLog('success', '🎯 Redirection vers page d\'accueil attendue');
      } else {
        this.addLog('error', '❌ Type utilisateur incorrect - devrait être locataire');
      }
    } else {
      const error = this.authService.error();
      this.addLog('error', `❌ Échec de connexion: ${error}`);
    }
  }
  
  logout() {
    this.addLog('info', '🚪 Déconnexion...');
    this.authService.logout();
    this.addLog('success', '✅ Déconnexion réussie');
  }
  
  formatUser(user: any): string {
    if (!user) return 'Aucun utilisateur';
    
    return JSON.stringify({
      nom: user.nom,
      prenom: user.prenom,
      email: user.email,
      type: user.type,
      forfait: user.forfait
    }, null, 2);
  }
  
  addLog(type: 'info' | 'success' | 'error', message: string) {
    const timestamp = new Date().toLocaleTimeString();
    this.actionLogs.unshift({ timestamp, message, type });
    
    // Garder seulement les 20 derniers logs
    if (this.actionLogs.length > 20) {
      this.actionLogs = this.actionLogs.slice(0, 20);
    }
  }
  
  getLogClass(type: string): string {
    switch (type) {
      case 'success': return 'bg-green-50 text-green-800 border-l-4 border-green-400';
      case 'error': return 'bg-red-50 text-red-800 border-l-4 border-red-400';
      default: return 'bg-blue-50 text-blue-800 border-l-4 border-blue-400';
    }
  }
  
  clearLogs() {
    this.actionLogs = [];
    this.addLog('info', '🗑️ Historique vidé');
  }
  
  trackByIndex(index: number): number {
    return index;
  }
  
  goHome() {
    this.router.navigate(['/']);
  }
  
  goAuth() {
    this.router.navigate(['/auth']);
  }
}
