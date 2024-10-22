import { Component, input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { CalendarModule } from 'primeng/calendar';
import { DropdownModule } from 'primeng/dropdown';
import { FileUploadModule } from 'primeng/fileupload';
import { InputTextModule } from 'primeng/inputtext';

import { COUNTRIES } from '../../helpers/countries';
import { FormFieldComponent } from '../../shared';
import { FileUploadComponent } from '../file-upload/file-upload.component';

@Component({
  selector: 'app-parent-form',
  standalone: true,
  imports: [
    CalendarModule,
    FileUploadModule,
    FormFieldComponent,
    InputTextModule,
    ReactiveFormsModule,
    FileUploadComponent,
    DropdownModule,
  ],
  templateUrl: './parent-form.component.html',
  styleUrl: './parent-form.component.scss',
})
export class ParentFormComponent {
  parentForm = input<FormGroup>();
  public countries = COUNTRIES;
}
