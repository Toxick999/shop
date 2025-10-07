import {CanActivateFn, Router} from '@angular/router';
import {inject} from '@angular/core';
import {Auth} from './auth';
import {Location} from '@angular/common';

export const authForwardGuard: CanActivateFn = (route, state) => {
  const authService = inject(Auth);
  const router = inject(Router);

  if (authService.getIsLoggedIn()) {
    router.navigate(['/']);
    return false;
  }

  return true;
};
