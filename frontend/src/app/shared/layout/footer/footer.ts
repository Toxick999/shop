import {Component, Input, input} from '@angular/core';
import {NgForOf} from '@angular/common';
import {RouterLink} from "@angular/router";
import {CategoryWithTypeType} from '../../../../types/category-with-type.type';


@Component({
  selector: 'app-footer',
    imports: [
        NgForOf,
        RouterLink
    ],
  templateUrl: './footer.html',
  standalone: true,
  styleUrl: './footer.scss'
})
export class Footer {

  @Input() categories: CategoryWithTypeType[] = [];

}
