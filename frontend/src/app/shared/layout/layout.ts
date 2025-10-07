import {Component, OnInit} from '@angular/core';
import {Header} from '../layout/header/header';
import {Footer} from '../layout/footer/footer';
import {RouterOutlet} from '@angular/router';
import {Category} from '../../shared/services/category';
import {CategoryWithTypeType} from '../../../types/category-with-type.type';

@Component({
  selector: 'app-layout',
  imports: [
    Header,
    Footer,
    RouterOutlet
  ],
  templateUrl: './layout.html',
  standalone: true
})
export class Layout implements OnInit {

  categories: CategoryWithTypeType[] = [];

  constructor(private categoryService: Category) {
  }

  ngOnInit() {
    this.categoryService.getCategoriesWithTypes()
      .subscribe(
        (categories: CategoryWithTypeType[]) => {
          this.categories = categories.map(item => {
              return Object.assign({typesUrl: item.types.map(item => item.url)}, item);
            });
        });
  }
}
