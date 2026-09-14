import { Component, input, output, signal } from '@angular/core';

@Component({
  selector: 'app-modal',
  imports: [],
  templateUrl: './modal.html',
  styleUrl: './modal.css',
})
export class Modal {

  title = input.required<string>();
  modalOpen = input.required<boolean>();

  closeModal = output<void>();

  close() {
    this.closeModal.emit();
  }
}
