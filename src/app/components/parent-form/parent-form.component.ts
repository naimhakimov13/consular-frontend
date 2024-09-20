import { Component, effect, input } from '@angular/core';
import { CalendarModule } from 'primeng/calendar';
import { FileUploadModule } from 'primeng/fileupload';
import { FormFieldComponent } from '../../shared';
import { InputTextModule } from 'primeng/inputtext';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-parent-form',
  standalone: true,
  imports: [
    CalendarModule,
    FileUploadModule,
    FormFieldComponent,
    InputTextModule,
    ReactiveFormsModule,
  ],
  templateUrl: './parent-form.component.html',
  styleUrl: './parent-form.component.scss',
})
export class ParentFormComponent {
  parentForm = input<FormGroup>();
}
