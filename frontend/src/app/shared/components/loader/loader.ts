import {Component, OnInit} from '@angular/core';
import {MatProgressSpinner} from '@angular/material/progress-spinner';
import {NgIf} from '@angular/common';
import {LoaderService} from '../../../shared/services/loader';

@Component({
  selector: 'app-loader',
  imports: [
    MatProgressSpinner,
    NgIf
  ],
  templateUrl: './loader.html',
  standalone: true,
  styleUrl: './loader.scss'
})

export class Loader implements OnInit {

  isShowed: boolean = false;

  constructor(private loaderService: LoaderService) {
  }

  ngOnInit() {
    this.loaderService.isShowed$.subscribe((isShowed: boolean) => {
      this.isShowed = isShowed;
    })
  }
}
