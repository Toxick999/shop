import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';

@Component({
  selector: 'count-selector',
  imports: [
    ReactiveFormsModule,
    FormsModule
  ],
  templateUrl: './count-selector.html',
  standalone: true,
  styleUrl: './count-selector.scss'
})
export class CountSelector implements OnInit {

  @Input() count: number = 1;

  @Output() onCountChange: EventEmitter<number> = new EventEmitter<number>();

  constructor() {
  }

  ngOnInit() {
  }

  countChange() {
    this.onCountChange.emit(this.count);
  }


  decreaseCount(): void {
    if (this.count > 0) {
      this.count--;
      this.countChange();
    }
  }

  increaseCount(): void {
    this.count++;
    this.countChange();
  }
}
