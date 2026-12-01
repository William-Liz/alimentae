import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from './auth.service';

export const doacaoGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    return router.createUrlTree(['/login']);
  }

  const tipoUsuario = authService.tipoUsuario();

  if (tipoUsuario !== 'EMPRESA' && tipoUsuario !== 'ONG') {
    return router.createUrlTree(['/perfil']);
  }

  return true;
};
