import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError, from } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  
  // Obtenir le token d'accès
  const token = authService.getAccessToken();
  
  // Cloner la requête et ajouter l'Authorization header si le token existe
  let authReq = req;
  if (token && !req.url.includes('/auth/login') && !req.url.includes('/auth/register')) {
    authReq = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`)
    });
  }
  
  // Traiter la requête
  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // Si erreur 401 (Unauthorized), essayer de rafraîchir le token
      if (error.status === 401 && !req.url.includes('/auth/')) {
        return from(authService.refreshToken()).pipe(
          switchMap(success => {
            if (success) {
              // Retry de la requête avec le nouveau token
              const newToken = authService.getAccessToken();
              const retryReq = req.clone({
                headers: req.headers.set('Authorization', `Bearer ${newToken}`)
              });
              return next(retryReq);
            } else {
              // Échec du refresh, rediriger vers login
              authService.logout();
              return throwError(() => error);
            }
          })
        );
      }
      
      return throwError(() => error);
    })
  );
};
