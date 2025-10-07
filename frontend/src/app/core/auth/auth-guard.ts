import {CanActivateFn} from '@angular/router';
import {inject} from '@angular/core';
import {Auth} from './auth';
import {MatSnackBar} from '@angular/material/snack-bar';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(Auth);
  const _snackBar = inject(MatSnackBar);


  const isLoggedIn = authService.getIsLoggedIn();

  if (!isLoggedIn) {
    _snackBar.open('Для доступа необходимо авторизоваться', undefined, {duration: 2500});
  }

  return isLoggedIn;
};
