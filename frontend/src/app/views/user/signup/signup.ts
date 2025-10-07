import {Component, OnInit} from '@angular/core';
import {Router, RouterLink} from '@angular/router';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Auth} from '../../../core/auth/auth';
import {MatSnackBar} from '@angular/material/snack-bar';
import {NgStyle} from '@angular/common';
import {PasswordRepeat} from '../../../shared/directives/password-repeat';
import {DefaultResponseType} from '../../../../types/default-response.type';
import {LoginResponseType} from '../../../../types/login-response.type';
import {HttpErrorResponse} from '@angular/common/http';

@Component({
  selector: 'app-signup',
  imports: [
    RouterLink,
    ReactiveFormsModule,
    NgStyle,
    PasswordRepeat,
    PasswordRepeat
  ],
  templateUrl: './signup.html',
  standalone: true,
  styleUrl: './signup.scss'
})
export class Signup implements OnInit {

  signupForm!: FormGroup;


  constructor(private fb: FormBuilder, private authService: Auth, private _snackBar: MatSnackBar, private router: Router) {
  }

  ngOnInit() {
    this.signupForm = this.fb.group({
      email: ['', [Validators.email, Validators.required]],
      password: ['', [Validators.required, Validators.pattern(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])[a-zA-Z0-9]{8,}$/)]],
      passwordRepeat: ['', [Validators.required, Validators.pattern(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])[a-zA-Z0-9]{8,}$/)]],
      agree: [false, Validators.requiredTrue]
    });
  }


  signup() {
    if (this.signupForm.valid && this.signupForm.value.email && this.signupForm.value.password && this.signupForm.value.passwordRepeat && this.signupForm.value.agree) {
      this.authService.signup(this.signupForm.value.email, this.signupForm.value.password, this.signupForm.value.passwordRepeat)
        .subscribe({
          next: (data: DefaultResponseType | LoginResponseType) => {
            let error = null;
            if ((data as DefaultResponseType).error !== undefined) {
              error = (data as DefaultResponseType).error;
            }

            const loginResponse = data as LoginResponseType;
            if (!(loginResponse).accessToken || !(loginResponse).refreshToken || !(loginResponse).userId) {
              error = 'Ошибка регистрации';
            }

            if (error) {
              if (typeof error === 'string') {
                this._snackBar.open(error, undefined, {duration: 2500});
                throw new Error(error);
              } else {
                this._snackBar.open('Unknown error', undefined, {duration: 2500});
                throw new Error('Unknown error registration');
              }
            }

            this.authService.setTokens((loginResponse).accessToken, (loginResponse).refreshToken)
            this.authService.userIdKey = loginResponse.userId;
            this._snackBar.open('Вы успешно зарегистрировалиь', undefined, {duration: 2500});
            this.router.navigate(['/']);

          },
          error: (errorResponse: HttpErrorResponse) => {
            if (errorResponse.error && errorResponse.error.message) {
              this._snackBar.open(errorResponse.error.message, undefined, {duration: 2500});

            } else {
              this._snackBar.open('ошибка регистрации', undefined, {duration: 2500});
            }
          }
        });
    }
  }
}
