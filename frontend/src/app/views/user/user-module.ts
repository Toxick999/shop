import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { UserRoutingModule } from './user-routing-module';
import {ReactiveFormsModule} from '@angular/forms';
import {Login} from './login/login';
import {Signup} from './signup/signup';
import {SharedModule} from '../../shared/shared-module';


@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    UserRoutingModule,
    ReactiveFormsModule,
    Login,
    Signup,
    SharedModule
  ]
})
export class UserModule { }
