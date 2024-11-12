import { Component, input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { CalendarModule } from 'primeng/calendar';
import { DividerModule } from 'primeng/divider';
import { DropdownModule } from 'primeng/dropdown';
import { FileUploadModule } from 'primeng/fileupload';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';

import { COUNTRIES } from '../../helpers/countries';
import { NATIONALITIES } from '../../helpers/nationalities';
import { OccupationType } from '../../models/birth.certificate';
import { FormFieldComponent } from '../../shared';
import { DragDropFileUploadComponent } from '../drag-drop-file-upload/drag-drop-file-upload.component';

@Component({
  selector: 'app-parent-form',
  standalone: true,
  imports: [
    CalendarModule,
    FileUploadModule,
    FormFieldComponent,
    InputTextModule,
    ReactiveFormsModule,
    DropdownModule,
    DragDropFileUploadComponent,
    InputTextareaModule,
    DividerModule,
  ],
  templateUrl: './parent-form.component.html',
  styleUrl: './parent-form.component.scss',
})
export class ParentFormComponent {
  parentForm = input<FormGroup>();
  isEdit = input<boolean>(false);
  public countries = COUNTRIES;
  public nationalities = NATIONALITIES;
  public occupations: { name: string; value: OccupationType }[] = [
    { name: 'Student', value: OccupationType.STUDENT },
    { name: 'Employee', value: OccupationType.EMPLOYEE },
    { name: 'Unemployed', value: OccupationType.UNEMPLOYED },
  ];
  public occupationType = OccupationType;
}
