import {Component, OnInit} from '@angular/core';
import {ProductCard} from '../../../shared/components/product-card/product-card';
import {Product} from '../../../shared/services/product';
import {ProductType} from '../../../../types/product.type';
import {NgForOf, NgIf} from '@angular/common';
import {Category} from '../../../shared/services/category';
import {CategoryWithTypeType} from '../../../../types/category-with-type.type';
import {CategoryFilter} from '../../../shared/components/category-filter/category-filter';
import {ActivatedRoute, Router} from '@angular/router';
import {ActiveParamsUtils} from '../../../shared/utils/active-params.utils';
import {ActiveParamsType} from '../../../../types/active-params.type';
import {AppliedFilterType} from '../../../../types/applied-filter.type';
import {debounceTime} from 'rxjs';
import {CartService} from '../../../shared/services/cart';
import {CartType} from '../../../../types/cart.type';
import {FavoriteService} from '../../../shared/services/favorite';
import {FavoriteType} from '../../../../types/favorite.type';
import {DefaultResponseType} from '../../../../types/default-response.type';
import {Auth} from '../../../core/auth/auth';

@Component({
  selector: 'app-catalog',
  imports: [
    ProductCard,
    NgForOf,
    CategoryFilter,
    NgIf
  ],
  templateUrl: './catalog.html',
  standalone: true,
  styleUrl: './catalog.scss'
})
export class Catalog implements OnInit {

  products: ProductType[] = [];
  categoriesWithTypes: CategoryWithTypeType[] = [];
  activeParams: ActiveParamsType = {types: []};
  appliedFilters: AppliedFilterType[] = [];
  sortingOpen = false;
  sortingOptions: { name: string, value: string }[] = [
    {name: 'От А до Я', value: 'az-asc'},
    {name: 'От Я до А', value: 'az-desc'},
    {name: 'По возрастанию цены', value: 'price-asc'},
    {name: 'По убыванию цены', value: 'price-desc'},
  ];
  pages: number[] = [];
  cart: CartType | null = null;
  favoriteProducts: FavoriteType[] | null = null;

  constructor(private productService: Product,
              private categoryService: Category,
              private activatedRoute: ActivatedRoute,
              private router: Router,
              private authService: Auth,
              private cartService: CartService,
              private favoriteService: FavoriteService) {
  }

  ngOnInit(): void {

    this.cartService.getCart()
      .subscribe((data: CartType | DefaultResponseType) => {
        if ((data as DefaultResponseType).error !== undefined) {
          throw new Error((data as DefaultResponseType).message);
        }

        this.cart = data as CartType;


        if (this.authService.getIsLoggedIn()) {
          this.favoriteService.getFavorites()
            .subscribe(
              {
                next: (data: FavoriteType[] | DefaultResponseType) => {
                  if ((data as DefaultResponseType).error !== undefined) {
                    const error = (data as DefaultResponseType).message;
                    this.processCatalog();
                    throw new Error(error);
                  }

                  this.favoriteProducts = data as FavoriteType[];
                  this.processCatalog();

                },
                error: (error) => {
                  this.processCatalog();
                }
              }
            )
        } else {
          this.processCatalog();
        }

      });
  }

  processCatalog() {
    this.categoryService.getCategoriesWithTypes()
      .subscribe(data => {
        this.categoriesWithTypes = data;

        this.activatedRoute.queryParams
          .pipe(
            debounceTime(500),
          )
          .subscribe(params => {
            this.activeParams = ActiveParamsUtils.processParams(params);

            this.appliedFilters = [];
            this.activeParams.types.forEach(url => {

              for (let i = 0; i < this.categoriesWithTypes.length; i++) {
                const foundType = this.categoriesWithTypes[i].types.find(type => type.url === url);
                if (foundType) {
                  this.appliedFilters.push({
                    name: foundType.name,
                    urlParam: foundType.url
                  })
                }
              }
            });

            if (this.activeParams.heightFrom) {
              this.appliedFilters.push({
                name: 'Высота: от ' + this.activeParams.heightFrom + ' см',
                urlParam: 'heightFrom'
              })
            }

            if (this.activeParams.heightTo) {
              this.appliedFilters.push({
                name: 'Высота: до ' + this.activeParams.heightTo + ' см',
                urlParam: 'heightTo'
              })
            }

            if (this.activeParams.diameterFrom) {
              this.appliedFilters.push({
                name: 'Диаметр: от ' + this.activeParams.diameterFrom + ' см',
                urlParam: 'diameterFrom'
              })
            }

            if (this.activeParams.diameterTo) {
              this.appliedFilters.push({
                name: 'Диаметр: до ' + this.activeParams.diameterTo + ' см',
                urlParam: 'diameterTo'
              });
            }

            this.productService.getProducts(this.activeParams)
              .subscribe(data => {
                this.pages = [];
                for (let i = 1; i <= data.pages; i++) {
                  this.pages.push(i);
                }

                if (this.cart && this.cart.items.length > 0) {
                  this.products = data.items.map(product => {
                    if (this.cart) {
                      const productInCart = this.cart.items.find(item => item.product.id === product.id);

                      if (productInCart) {
                        product.countInCart = productInCart.quantity;
                      }
                    }

                    return product;
                  });
                } else {
                  this.products = data.items;
                }


                if (this.favoriteProducts) {
                  this.products = this.products.map(product => {
                    const productInFavorite = this.favoriteProducts?.find(item => item.id as string === product.id);
                    if (productInFavorite) {
                      product.isInFavorite = true;
                    }
                    return product;
                  });
                }

              });

          });

      });
  }


  removeAppliedFilter(appliedFilter: AppliedFilterType) {
    if (appliedFilter.urlParam === 'heightFrom' || appliedFilter.urlParam === 'heightTo'
      || appliedFilter.urlParam === 'diameterFrom' || appliedFilter.urlParam === 'diameterTo') {
      delete this.activeParams[appliedFilter.urlParam];
    } else {
      this.activeParams.types = this.activeParams.types.filter(item => item !== appliedFilter.urlParam);
    }

    this.activeParams.page = 1;
    this.router.navigate(['/catalog'], {queryParams: this.activeParams});
  }

  toggleSorting() {
    this.sortingOpen = !this.sortingOpen;
  }

  sort(value: string) {
    this.activeParams.sort = value;
    this.router.navigate(['/catalog'], {queryParams: this.activeParams});

  }

  openPage(page: number) {
    this.activeParams.page = page;
    this.router.navigate(['/catalog'], {queryParams: this.activeParams});
  }

  openPrevPage() {
    if (this.activeParams.page && this.activeParams.page > 1) {
      this.activeParams.page--;
      this.router.navigate(['/catalog'], {queryParams: this.activeParams});
    }
  }

  openNextPage() {
    if (this.activeParams.page && this.activeParams.page < this.pages.length) {
      this.activeParams.page++;
      this.router.navigate(['/catalog'], {queryParams: this.activeParams});
    }
  }
}
