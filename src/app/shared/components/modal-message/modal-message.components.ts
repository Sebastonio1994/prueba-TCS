import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  standalone: true,
  selector: 'app-modal-message',
  imports: [CommonModule],
  templateUrl: './modal-message.components.html',
  styleUrls: ['./modal-message.components.css'],
})
export class ModalMessageComponent {
  @Input() visible = false;
  @Input() title = 'Mensaje';
  @Input() message = '';
  @Input() type: 'success' | 'error' = 'success';

  @Output() close = new EventEmitter<void>();

  onClose() {
    this.close.emit();
  }
}
