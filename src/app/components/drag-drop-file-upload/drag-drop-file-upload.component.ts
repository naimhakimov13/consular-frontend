import {
  animate,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';
import { NgIf } from '@angular/common';
import { Component, HostListener, Input } from '@angular/core';
import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
} from '@angular/forms';
import { environment } from 'environments/environment.development';

import { Button } from 'primeng/button';
import { ImageModule } from 'primeng/image';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-drag-drop-file-upload',
  templateUrl: './drag-drop-file-upload.component.html',
  styleUrls: ['./drag-drop-file-upload.component.scss'],
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: DragDropFileUploadComponent,
      multi: true,
    },
  ],
  imports: [ReactiveFormsModule, NgIf, Button, ToastModule, ImageModule],
  animations: [
    trigger('fade', [
      state('void', style({ opacity: 0 })),
      transition(':enter', [animate('150ms ease-in', style({ opacity: 1 }))]),
      transition(':leave', [animate('150ms ease-out', style({ opacity: 0 }))]),
    ]),
  ],
})
export class DragDropFileUploadComponent implements ControlValueAccessor {
  @Input() acceptedFormats = '.pdf,.jpg,.png';
  @Input() isEdit = false;

  fileOver = false;
  selectedFileName: string | null = null;
  fileSizeExceeded = false;
  isFormatNotSupported = false;
  readonly maxFileSize = 5242880; // 5 MB
  public imageUrl = `${environment.imageUrl}/`;

  public previewVisible: boolean = false;

  @HostListener('document:keydown.escape', ['$event']) onEscape() {
    if (this.previewVisible) {
      this.closePreview();
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.fileOver = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.fileOver = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.fileOver = false;

    if (event.dataTransfer && event.dataTransfer.files.length > 0) {
      const file = event.dataTransfer.files[0];
      this.handleFile(file);
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      this.handleFile(file);
    }
  }

  handleFile(file: File): void {
    this.fileSizeExceeded = false;
    this.isFormatNotSupported = false;
    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    const validFormats = this.acceptedFormats
      .split(',')
      .map((format) => format.trim().replace('.', ''));

    if (validFormats.includes(fileExtension!)) {
      if (file.size > this.maxFileSize) {
        this.fileSizeExceeded = true;
        this.selectedFileName = null;
      } else {
        this.fileSizeExceeded = false;
        this.selectedFileName = file.name;
        this.onChange(file);
      }
    } else {
      this.isFormatNotSupported = true;
    }
  }

  removeFile(event: Event, fileInput: HTMLInputElement): void {
    event.stopPropagation();
    this.selectedFileName = null;
    fileInput.value = '';
    this.onChange(null);
  }

  onChange = (file: File | null) => {};

  onTouched = () => {};

  writeValue(file: string | null): void {
    this.selectedFileName = file;
  }

  registerOnChange(fn: (file: File | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  closePreview(): void {
    this.previewVisible = false;
  }

  showPreviewImage(event: MouseEvent): void {
    if (!this.isEdit) {
      return;
    }
    event.stopPropagation();

    if (this.isFilePdf()) {
      window.open(`${this.imageUrl}${this.selectedFileName}`, '_blank');
    } else {
      this.previewVisible = true;
    }
  }

  private isFilePdf(): boolean {
    return !!this.selectedFileName && this.selectedFileName.endsWith('.pdf');
  }
}
