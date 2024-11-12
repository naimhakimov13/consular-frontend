import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';

import { Button } from 'primeng/button';
import { InputTextareaModule } from 'primeng/inputtextarea';

import { FormFieldComponent } from '@shared/controls';

@Component({
  selector: 'app-feedback',
  standalone: true,
  imports: [
    InputTextareaModule,
    Button,
    ReactiveFormsModule,
    FormFieldComponent,
  ],
  templateUrl: './feedback.component.html',
  styleUrl: './feedback.component.scss',
})
export class FeedbackComponent {
  feedbackControl = new FormControl(null, [Validators.required]);
}
