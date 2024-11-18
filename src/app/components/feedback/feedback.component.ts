import { Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { finalize, first } from 'rxjs';

import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { InputTextareaModule } from 'primeng/inputtextarea';

import { FormFieldComponent } from '@shared/controls';

import { EmailInterface, Template } from '../../models/email.interface';
import { EmailService } from '../../services/email.service';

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
  public feedbackControl = new FormControl<string>('');
  public ref = inject(DynamicDialogRef);
  private emailService = inject(EmailService);
  private config = inject(DynamicDialogConfig<{ email: string }>);
  public isLoading = false;
  private messageService = inject(MessageService);

  onSubmit() {
    if (!this.feedbackControl.value) {
      this.feedbackControl.setErrors({
        customError: 'This field is required',
      });
      return;
    }
    this.isLoading = true;

    const data: EmailInterface = {
      email: this.config.data.email,
      feedback: this.feedbackControl.value as string,
      template: Template.FEEDBACK,
    };
    this.emailService
      .sendEmail(data)
      .pipe(
        first(),
        finalize(() => (this.isLoading = false)),
      )
      .subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Feedback was sent successfully',
          });
          this.ref.close(true);
        },
      });
  }

  closeDialog() {
    this.ref.close();
  }
}
