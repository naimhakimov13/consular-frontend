import { Component, inject } from '@angular/core';

import { Button } from 'primeng/button';
import { DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
  selector: 'app-footer-dialog',
  standalone: true,
  imports: [Button],
  templateUrl: './footer-dialog.component.html',
  styleUrl: './footer-dialog.component.scss',
})
export class FooterDialogComponent {
  private ref = inject(DynamicDialogRef);

  closeDialog(): void {
    this.ref.close('save');
  }
}
