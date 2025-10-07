import {Component, OnInit} from '@angular/core';
import {FavoriteService} from '../../../shared/services/favorite';
import {FavoriteType} from '../../../../types/favorite.type';
import {DefaultResponseType} from '../../../../types/default-response.type';
import {NgForOf, NgIf} from '@angular/common';
import {environment} from '../../../../environments/environment';
import {RouterLink} from '@angular/router';
import {CountSelector} from '../../../shared/components/count-selector/count-selector';
import {CartService} from '../../../shared/services/cart';
import {CartType} from '../../../../types/cart.type';

@Component({
  selector: 'app-favourite',
  imports: [
    NgForOf,
    RouterLink,
    NgIf,
    CountSelector
  ],
  templateUrl: './favourite.html',
  standalone: true,
  styleUrl: './favourite.scss'
})
export class Favourite implements OnInit {

  products: FavoriteType[] = [];
  cart: CartType | null = null;
  serverStaticPath = environment.serverStaticPath;

  constructor(
    private favoriteService: FavoriteService,
    private cartService: CartService,
  ) {
  }

  ngOnInit() {
    this.favoriteService.getFavorites()
      .subscribe((data: FavoriteType[] | DefaultResponseType) => {
        if ((data as DefaultResponseType).error !== undefined) {
          const error = (data as DefaultResponseType).message;
          throw new Error(error);
        }

        this.products = data as FavoriteType[];


        this.cartService.getCart()
          .subscribe((data: CartType | DefaultResponseType) => {
            if ((data as DefaultResponseType).error !== undefined) {
              throw new Error((data as DefaultResponseType).message);
            }

            this.cart = data as CartType;


            this.products.forEach(element => {

              element.countInCart = 1;
              if (this.cart) {
                this.cart.items.forEach(item => {
                  if (item.product.id === element.id && item.quantity) {
                    element.count = 1;
                    element.countInCart = item.quantity;
                  }
                })
              }

            })
            console.log(this.products);
          })

      })
  }

  removeFromFavorite(id: string): void {
    this.favoriteService.removeFavorite(id)
      .subscribe((data: DefaultResponseType) => {
        if (data.error) {
          throw new Error(data.message);
        }

        this.products = this.products.filter(item => item.id !== id);
      });
  }

  updateCount(count: number, product: FavoriteType) {
    if (product.count) {
      this.cartService.updateCart(product.id, count)
        .subscribe((data: CartType | DefaultResponseType) => {
          if ((data as DefaultResponseType).error !== undefined) {
            throw new Error((data as DefaultResponseType).message);
          }

          product.count = count;
        });
    }

  }

  addToCart(count: number, product: FavoriteType) {
    this.cartService.updateCart(product.id, count)
      .subscribe((data: CartType | DefaultResponseType) => {
        if ((data as DefaultResponseType).error !== undefined) {
          throw new Error((data as DefaultResponseType).message);
        }

        product.count = count;
      });
  }

  removeFromCart(product: FavoriteType) {
    this.cartService.updateCart(product.id, 0)
      .subscribe((data: CartType | DefaultResponseType) => {
        if ((data as DefaultResponseType).error !== undefined) {
          throw new Error((data as DefaultResponseType).message);
        }

        product.countInCart = 1;
        product.count = 0;
      });
  }
}
