import {Component, Input, OnInit} from '@angular/core';
import {Router, RouterLink} from '@angular/router';
import {ProductType} from '../../../../types/product.type';
import {NgIf} from '@angular/common';
import {environment} from '../../../../environments/environment';
import {FormsModule} from '@angular/forms';
import {CountSelector} from '../../../shared/components/count-selector/count-selector';
import {CartService} from '../../../shared/services/cart';
import {CartType} from '../../../../types/cart.type';
import {DefaultResponseType} from '../../../../types/default-response.type';
import {FavoriteType} from '../../../../types/favorite.type';
import {Auth} from '../../../core/auth/auth';
import {MatSnackBar} from '@angular/material/snack-bar';
import {FavoriteService} from '../../../shared/services/favorite';

@Component({
  selector: 'product-card',
  imports: [
    RouterLink,
    NgIf,
    FormsModule,
    CountSelector
  ],
  templateUrl: './product-card.html',
  standalone: true,
  styleUrl: './product-card.scss'
})
export class ProductCard implements OnInit {

  @Input() product!: ProductType;
  serverStaticPath = environment.serverStaticPath;
  count: number = 1;
  isLogged: boolean = false;
  @Input() isLite: boolean = false;
  @Input() countInCart: number | undefined = 0;


  constructor(private cartService: CartService,
              private authService: Auth,
              private favoriteService: FavoriteService,
              private _snackBar: MatSnackBar,
              private router: Router,) {
    this.isLogged = this.authService.getIsLoggedIn();
  }

  ngOnInit() {
    if (this.countInCart && this.countInCart > 0) {
      this.count = this.countInCart;
    }
  }

  addToCart() {
    this.cartService.updateCart(this.product.id, this.count)
      .subscribe((data: CartType | DefaultResponseType) => {
        if ((data as DefaultResponseType).error !== undefined) {
          throw new Error((data as DefaultResponseType).message);
        }

        this.countInCart = this.count;
      });
  }

  updateCount(value: number) {
    this.count = value;
    if (this.countInCart) {
      this.cartService.updateCart(this.product.id, this.count)
        .subscribe((data: CartType | DefaultResponseType) => {
          if ((data as DefaultResponseType).error !== undefined) {
            throw new Error((data as DefaultResponseType).message);
          }

          this.countInCart = this.count;
        });
    }
  }

  removeFromCart() {
    this.cartService.updateCart(this.product.id, 0)
      .subscribe((data: CartType | DefaultResponseType) => {
        if ((data as DefaultResponseType).error !== undefined) {
          throw new Error((data as DefaultResponseType).message);
        }

        this.countInCart = 0;
        this.count = 1;
      });
  }

  updateFavorite() {
    if (!this.authService.getIsLoggedIn()) {
      this._snackBar.open('Для добавления в избранное необходимо авторизоваться', undefined, {duration: 2500});
      return;
    }

    if (this.product.isInFavorite) {
      this.favoriteService.removeFavorite(this.product.id)
        .subscribe((data: DefaultResponseType) => {
          if (data.error) {
            throw new Error(data.message);
          }

          this.product.isInFavorite = false;
        });
    } else {
      this.favoriteService.addFavorite(this.product.id)
        .subscribe((data: FavoriteType | DefaultResponseType) => {
          if ((data as DefaultResponseType).error !== undefined) {
            throw new Error((data as DefaultResponseType).message);
          }

          this.product.isInFavorite = true;
        });
    }

  }

  navigate() {
    if (this.isLite) {
      this.router.navigate(['/product/' + this.product.url]);
    }
  }
}
