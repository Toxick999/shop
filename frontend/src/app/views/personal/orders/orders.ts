import {Component, OnInit} from '@angular/core';
import {RouterLink} from "@angular/router";
import {OrderService} from '../../../shared/services/order';
import {OrderType} from '../../../../types/order.type';
import {DefaultResponseType} from '../../../../types/default-response.type';
import {NgForOf, NgIf} from '@angular/common';
import {OrderStatusUtils} from '../../../shared/utils/order-status.utils';

@Component({
  selector: 'app-orders',
  imports: [
    RouterLink,
    NgForOf,
    NgIf
  ],
  templateUrl: './orders.html',
  standalone: true,
  styleUrl: './orders.scss'
})
export class Orders implements OnInit {


  orders: OrderType[] = [];


  constructor(private orderService: OrderService) {
  }

  ngOnInit() {


    this.orderService.getOrders()
      .subscribe((data: OrderType[] | DefaultResponseType) => {
        if ((data as DefaultResponseType).error !== undefined) {
          throw new Error((data as DefaultResponseType).message);
        }

        this.orders = (data as OrderType[]).map(item => {
          const status = OrderStatusUtils.getStatusAndColor(item.status)

          item.statusRus = status.name;
          item.color = status.color;


          return item;
        });
      })
  }

}
