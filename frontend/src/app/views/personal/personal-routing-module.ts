import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {Favourite} from './favourite/favourite';
import {Orders} from './orders/orders';
import {Info} from './info/info';

const routes: Routes = [
  {path: 'favorite', component: Favourite},
  {path: 'orders', component: Orders},
  {path: 'profile', component: Info}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PersonalRoutingModule { }
