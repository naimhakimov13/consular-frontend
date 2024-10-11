import { Component, forwardRef, inject } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { first } from 'rxjs';

import { UploadFileService } from '../../services/upload.file.service';
import { environment } from '../../../environments/environment.development';
import { ButtonDirective } from 'primeng/button';
import { Ripple } from 'primeng/ripple';

@Component({
  selector: 'app-file-upload',
  standalone: true,
  imports: [ButtonDirective, Ripple],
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
  public selectedFileName: string | null = null;
  private uploadFileService = inject(UploadFileService);

  private onChange: (file: string) => void = () => {};
  private onTouched: () => void = () => {};

  public env = environment.imageUrl;

  onFileSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.uploadFileService
        .upload(input.files[0])
        .pipe(first())
        .subscribe((fileUrl) => {
          this.selectedFileName = fileUrl;
          this.onChange(fileUrl);
          this.onTouched();
        });
    }
  }

  writeValue(fileName: string | null): void {
    if (fileName) {
      this.selectedFileName = fileName;
    }
  }

  registerOnChange(fn: (file: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  removeFile(fileElement: HTMLElement): void {
    fileElement.remove();
    this.selectedFileName = null;
    this.onChange('');
    this.onTouched();
  }
}
