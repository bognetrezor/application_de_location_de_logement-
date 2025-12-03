import { Routes } from '@angular/router';
import { HomeComponent } from './views/home/home.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'auth', loadComponent: () => import('./views/auth/auth.component').then(m => m.AuthComponent) },
  { path: 'proprietaire-dashboard', loadComponent: () => import('./views/proprietaire-dashboard/proprietaire-dashboard.component').then(m => m.ProprietaireDashboardComponent) },
  { path: 'logement/:id', loadComponent: () => import('./views/logement-detail/logement-detail.component').then(m => m.LogementDetailComponent) },
  { path: 'ajouter-logement', loadComponent: () => import('./views/add-logement/add-logement.component').then(m => m.AddLogementComponent) },
  { path: 'test-connexion', loadComponent: () => import('./components/test-connexion/test-connexion.component').then(m => m.TestConnexionComponent) },
  { path: 'test-auth', loadComponent: () => import('./components/test-auth/test-auth.component').then(m => m.TestAuthComponent) },
  { path: '**', redirectTo: '' }
];
