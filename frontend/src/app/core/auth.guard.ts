import { PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = () => {
  // côté serveur (SSR) il n'y a pas de token : on laisse passer,
  // la vérification se fait ensuite dans le navigateur
  if (!isPlatformBrowser(inject(PLATFORM_ID))) return true;

  return inject(AuthService).isLoggedIn()
    ? true
    : inject(Router).createUrlTree(['/login']);
};