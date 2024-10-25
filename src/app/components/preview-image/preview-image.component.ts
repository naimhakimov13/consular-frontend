import {
  animate,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';
import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  Output,
} from '@angular/core';

import { Button } from 'primeng/button';

@Component({
  standalone: true,
  selector: 'app-preview-image',
  template: `
    <div (click)="onClose.emit()" @fade class="image-preview">
      <img [src]="imageSrc" class="" alt="" />

      <p-button
        [rounded]="true"
        class="image-preview__icon"
        icon="pi pi-times"
      />
    </div>
  `,
  styles: [
    `
      .image-preview {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: 1200;
        display: flex;
        justify-content: center;
        align-items: center;
        background-color: rgba(0, 0, 0, 0.9);

        &__icon {
          position: fixed;
          top: 16px;
          right: 16px;
        }
      }
    `,
  ],
  imports: [Button],
  animations: [
    trigger('fade', [
      state('void', style({ opacity: 0 })),
      transition(':enter', [animate('150ms ease-in', style({ opacity: 1 }))]),
      transition(':leave', [animate('150ms ease-out', style({ opacity: 0 }))]),
    ]),
  ],
})
export class PreviewImageComponent {
  @Input() imageSrc: string | null = null;
  @Output() onClose = new EventEmitter<void>();

  @HostListener('document:keydown.escape', ['$event']) onEscape(
    event: KeyboardEvent,
  ) {
    event.stopPropagation();
    event.preventDefault();
    this.onClose.emit();
  }
}
