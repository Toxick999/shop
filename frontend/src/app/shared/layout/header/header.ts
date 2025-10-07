import {Component, Input, OnInit} from '@angular/core';
import {NgForOf, NgIf} from '@angular/common';
import {Router, RouterLink} from '@angular/router';
import {Auth} from '../../../core/auth/auth';
import {MatMenuModule} from '@angular/material/menu';
import {MatSnackBar} from '@angular/material/snack-bar';
import {CategoryWithTypeType} from '../../../../types/category-with-type.type';
import {CartService} from '../../../shared/services/cart';
import {DefaultResponseType} from '../../../../types/default-response.type';
import {FormControl, FormsModule, ReactiveFormsModule} from '@angular/forms';
import {Product} from '../../../shared/services/product';
import {ProductType} from '../../../../types/product.type';
import {environment} from '../../../../environments/environment';
import {debounceTime} from 'rxjs';

@Component({
  selector: 'app-header',
  imports: [
    NgForOf,
    RouterLink,
    NgIf,
    MatMenuModule,
    FormsModule,
    ReactiveFormsModule
  ],
  templateUrl: './header.html',
  standalone: true,
  styleUrl: './header.scss'
})
export class Header implements OnInit {

  searchField = new FormControl();
  showedSearch: boolean = false;
  serverStaticPath = environment.serverStaticPath;
  products: ProductType[] = [];
  isLogged: boolean = false;
  @Input() categories: CategoryWithTypeType[] = [];
  count: number = 0;

  constructor(private authService: Auth,
              private _snackBar: MatSnackBar,
              private router: Router,
              private cartService: CartService,
              private productService: Product) {
    this.isLogged = this.authService.getIsLoggedIn();
  }

  ngOnInit() {
    this.searchField.valueChanges
      .pipe(debounceTime(500))
      .subscribe(value => {
        if (value && value.length > 2) {
              this.productService.searchProducts(value)
                .subscribe((data:  ProductType[]) => {
                  this.products = data;
                })
            } else {
              this.products = [];
            }
      });

    this.authService.isLoggedIn$.subscribe(isLoggedIn => {
      this.isLogged = isLoggedIn;
    })

    this.cartService.getCartCount()
      .subscribe((data: { count: number } | DefaultResponseType) => {
        if ((data as DefaultResponseType).error !== undefined) {
          throw new Error((data as DefaultResponseType).message);
        }

        this.count = (data as { count: number }).count;

      });

    this.cartService.count$
      .subscribe(count => {
        this.count = count;
      })
  }

  logOut() {
    this.authService.logOut()
      .subscribe({
        next: () => {
          this.doLogout();
        },
        error: () => {
          this.doLogout();
        }
      });
  }

  doLogout(): void {
    this.authService.removeTokens();
    this.authService.userId = null;
    this._snackBar.open('Вы вышли из системы', undefined, {duration: 2500});
    this.router.navigate(['/'])
  }

  // changedSearchValue(newValue: string) {
  //   this.searchValue = newValue;
  //
  //   if (this.searchValue && this.searchValue.length > 2) {
  //     this.productService.searchProducts(this.searchValue)
  //       .subscribe((data:  ProductType[]) => {
  //         this.products = data;
  //       })
  //   } else {
  //     this.products = [];
  //   }
  // }

  selectProduct(url: string) {
    this.router.navigate(['/product/' + url]);
    this.searchField.setValue('');
    this.products = [];
  }

  changeShowedSearch(value: boolean) {
    setTimeout(() => {
      this.showedSearch = value;
    }, 100)

  }
}
