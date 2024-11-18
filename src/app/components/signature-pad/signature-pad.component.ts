import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  OnChanges,
  output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import SignaturePad from 'signature_pad';

import { Button } from 'primeng/button';

import { environment } from '../../../environments/environment.development';

@Component({
  selector: 'app-signature-pad',
  standalone: true,
  imports: [Button],
  templateUrl: './signature-pad.component.html',
  styleUrl: './signature-pad.component.scss',
})
export class SignaturePadComponent implements AfterViewInit, OnChanges {
  emitSignatureChange = output<File | null>();
  @ViewChild('canvas') canvasEl!: ElementRef;

  signaturePad!: SignaturePad;

  @Input()
  signatureSrc: string | null = null;

  imageSrc: string | null = null;

  @Input() isEdit = false;

  ngAfterViewInit(): void {
    this.signaturePad = new SignaturePad(this.canvasEl.nativeElement);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (
      changes['signatureSrc'].currentValue &&
      typeof changes['signatureSrc'].currentValue === 'string'
    ) {
      this.imageSrc = `${environment.imageUrl}/${changes['signatureSrc'].currentValue}`;
    }
  }

  clearPad(): void {
    this.signaturePad.clear();
    this.emitSignatureChange.emit(null);
    this.imageSrc = null;
  }

  handleMouseLeave(): void {
    const signatureFile = this.convertBase64ToImageFile(
      this.signaturePad.toDataURL(),
    );
    this.emitSignatureChange.emit(signatureFile);
  }

  private convertBase64ToImageFile(base64String: string): File {
    const byteString = atob(base64String.split(',')[1]);
    const mimeType = 'image/png';
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    const fileName = `${Date.now().toString()}.png`;

    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }

    const blob = new Blob([ab], { type: mimeType });

    return new File([blob], fileName, { type: mimeType });
  }
}
