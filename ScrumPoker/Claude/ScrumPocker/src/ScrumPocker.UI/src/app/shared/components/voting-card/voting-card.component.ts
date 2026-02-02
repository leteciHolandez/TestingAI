import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-voting-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button
      class="voting-card"
      [class.selected]="isSelected"
      (click)="onSelect()"
    >
      {{ displayValue }}
    </button>
  `,
  styles: [`
    .voting-card {
      width: 80px;
      height: 120px;
      border: 2px solid #3498db;
      border-radius: 8px;
      background: white;
      font-size: 24px;
      font-weight: bold;
      color: #3498db;
      cursor: pointer;
      transition: all 0.2s ease;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .voting-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 4px 12px rgba(52, 152, 219, 0.3);
    }

    .voting-card.selected {
      background: #3498db;
      color: white;
      transform: translateY(-10px);
      box-shadow: 0 6px 16px rgba(52, 152, 219, 0.4);
    }
  `]
})
export class VotingCardComponent {
  @Input() value!: string;
  @Input() isSelected = false;
  @Output() selected = new EventEmitter<string>();

  get displayValue(): string {
    return this.value === '∞' ? '∞' : this.value;
  }

  onSelect(): void {
    this.selected.emit(this.value);
  }
}
