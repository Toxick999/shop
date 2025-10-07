import {Component, OnInit} from '@angular/core';
import {Router, RouterLink} from '@angular/router';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {NgStyle} from '@angular/common';
import {Auth} from '../../../../app/core/auth/auth';
import {DefaultResponseType} from '../../../../types/default-response.type';
import {LoginResponseType} from '../../../../types/login-response.type';
import {HttpErrorResponse} from '@angular/common/http';
import {MatSnackBar} from '@angular/material/snack-bar';

@Component({
  selector: 'app-login',
  imports: [
    RouterLink,
    ReactiveFormsModule,
    NgStyle
  ],
  templateUrl: './login.html',
  standalone: true,
  styleUrl: './login.scss'
})
export class Login implements OnInit {

  loginForm!: FormGroup;


  constructor(private fb: FormBuilder, private authService: Auth, private _snackBar: MatSnackBar, private router: Router) {
  }

  ngOnInit() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.email, Validators.required]],
      password: ['', Validators.required],
      rememberMe: [false]
    });
  }

  login(): void {
    if (this.loginForm.valid && this.loginForm.value.email
      && this.loginForm.value.password) {
      this.authService.login(this.loginForm.value.email, this.loginForm.value.password, !!this.loginForm.value.rememberMe).subscribe({
        next: (data: DefaultResponseType | LoginResponseType) => {
          let error = null;
          if ((data as DefaultResponseType).error !== undefined) {
            error = (data as DefaultResponseType).error;
          }

          const loginResponse = data as LoginResponseType;
          if (!(loginResponse).accessToken || !(loginResponse).refreshToken || !(loginResponse).userId) {
            error = 'Ошибка авторизации';
          }

          if (error) {
            if (typeof error === 'string') {
              this._snackBar.open(error, undefined, {duration: 2500});
              throw new Error(error);
            } else {
              this._snackBar.open('Unknown error', undefined, {duration: 2500});
              throw new Error('Unknown error');
            }
          }

          this.authService.setTokens((loginResponse).accessToken, (loginResponse).refreshToken)
          this.authService.userIdKey = loginResponse.userId;
          this._snackBar.open('Вы успешно авторизовались', undefined, {duration: 2500});
          this.router.navigate(['/']);
        },
        error: (errorResponse: HttpErrorResponse) => {
          if (errorResponse.error && errorResponse.error.message) {
            this._snackBar.open(errorResponse.error.message, undefined, {duration: 2500});

          } else {
            this._snackBar.open('ошибка авторизации', undefined, {duration: 2500});
          }
        }
      });
    }
  }
}
