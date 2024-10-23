import { Component, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

import { PrimeTemplate } from 'primeng/api';
import { ButtonDirective } from 'primeng/button';
import { FileUploadHandlerEvent, FileUploadModule } from 'primeng/fileupload';
import { ImageModule } from 'primeng/image';
import { Ripple } from 'primeng/ripple';

import { environment } from '../../../environments/environment.development';

@Component({
  selector: 'app-file-upload',
  standalone: true,
  imports: [
    ButtonDirective,
    Ripple,
    FileUploadModule,
    PrimeTemplate,
    ImageModule,
  ],
  templateUrl: './file-upload.component.html',
  styleUrl: './file-upload.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FileUploadComponent),
      multi: true,
    },
  ],
})
export class FileUploadComponent implements ControlValueAccessor {
  public uploadedFiles: any[] = [];
  public imageUrl: string | null = null;
  public url = environment.imageUrl;

  private propagateChange: (value: any) => void = () => {};
  private propagateTouched: () => void = () => {};

  public isDisabled = false;
  public acceptedFileTypes = '.png, .jpeg, .jpg, .pdf, .heic, .webp';

  upload(event: FileUploadHandlerEvent) {
    this.propagateChange(event.files[0]);
  }

  registerOnChange(fn: any): void {
    this.propagateChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.propagateTouched = fn;
  }

  writeValue(obj: any): void {
    this.imageUrl = obj;
  }

  setDisabledState?(isDisabled: boolean): void {
    this.isDisabled = isDisabled;
  }

  onRemove(): void {
    this.propagateChange(null);
  }

  removeFile() {
    this.imageUrl = null;
    this.propagateChange(null);
  }
}
