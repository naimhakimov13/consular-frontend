import { NgIf } from '@angular/common';
import {
  ApplicationRef,
  Component,
  ComponentFactoryResolver,
  EmbeddedViewRef,
  Injector,
  Input,
} from '@angular/core';
import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
} from '@angular/forms';
import { environment } from 'environments/environment.development';

import { first } from 'rxjs';

import { Button } from 'primeng/button';
import { ImageModule } from 'primeng/image';
import { ToastModule } from 'primeng/toast';

import { PreviewImageComponent } from '../preview-image/preview-image.component';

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
})
export class DragDropFileUploadComponent implements ControlValueAccessor {
  @Input() acceptedFormats = '.pdf,.jpg,.png,.jpeg';
  @Input() isEdit = false;

  fileOver = false;
  selectedFileName: string | null = null;
  fileSizeExceeded = false;
  isFormatNotSupported = false;
  readonly maxFileSize = 5242880; // 5 MB
  public imageUrl = `${environment.imageUrl}/`;
  public urlObject: string | null = null;

  constructor(
    private applicationRef: ApplicationRef,
    private componentFactoryResolver: ComponentFactoryResolver,
    private injector: Injector,
  ) {}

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
        this.urlObject = null;
      } else {
        this.fileSizeExceeded = false;
        this.selectedFileName = file.name;
        this.urlObject = URL.createObjectURL(file);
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

  showPreviewImage(event: MouseEvent): void {
    if (!this.isEdit) {
      return;
    }
    event.stopPropagation();

    if (this.isFilePdf()) {
      window.open(
        this.urlObject
          ? this.urlObject
          : `${this.imageUrl}${this.selectedFileName}`,
        '_blank',
      );
    } else {
      this.renderOverlayInBody();
    }
  }

  private isFilePdf(): boolean {
    return !!this.selectedFileName && this.selectedFileName.endsWith('.pdf');
  }

  public renderOverlayInBody(): void {
    const overlayRef = this.componentFactoryResolver
      .resolveComponentFactory(PreviewImageComponent)
      .create(this.injector);

    overlayRef.instance.imageSrc = this.urlObject
      ? this.urlObject
      : this.imageUrl + this.selectedFileName;

    overlayRef.instance.onClose.pipe(first()).subscribe(() => {
      overlayRef.destroy();
    });

    this.applicationRef.attachView(overlayRef.hostView);
    const domElem = (overlayRef.hostView as EmbeddedViewRef<any>)
      .rootNodes[0] as HTMLElement;

    document.body.appendChild(domElem);
  }
}
