import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import {PasswordRepeat} from './directives/password-repeat';



@NgModule({
  declarations: [ ],
  imports: [
    CommonModule,
    PasswordRepeat
  ],
  exports: [PasswordRepeat]
})
export class SharedModule { }
