import { Component, inject, OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';

import { finalize, first } from 'rxjs';

import { MessageService } from 'primeng/api';
import { Button } from 'primeng/button';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { InputOtpModule } from 'primeng/inputotp';
import { InputTextModule } from 'primeng/inputtext';

import { FormFieldComponent } from '@shared/controls';

import { Template } from '../../models/email.interface';
import { EmailService } from '../../services/email.service';

@Component({
  selector: 'app-email-confirm',
  standalone: true,
  imports: [
    Button,
    ReactiveFormsModule,
    FormFieldComponent,
    InputTextModule,
    InputOtpModule,
  ],
  templateUrl: './email-confirm.component.html',
  styleUrl: './email-confirm.component.scss',
  providers: [MessageService],
})
export class EmailConfirmComponent implements OnInit {
  form = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    otp: new FormControl('', [Validators.required]),
  });

  private emailService = inject(EmailService);
  private messageService = inject(MessageService);
  public isOtpRequired: boolean = false;
  private ref = inject(DynamicDialogRef);
  public isLoading = false;
  private router = inject(Router);

  public onSend(): void {
    if (this.form.controls['email'].invalid) {
      this.form.controls['email'].markAsTouched();
      return;
    }

    this.isLoading = true;
    this.emailService
      .sendEmail({
        email: this.form.value.email || '',
        template: Template.OTP,
      })
      .pipe(
        first(),
        finalize(() => (this.isLoading = false)),
      )
      .subscribe({
        next: () => {
          this.isOtpRequired = true;
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Email sent',
          });
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to send email',
          });
        },
      });
  }

  public onConfirm(value = this.form.value.otp): void {
    if (this.form.controls['otp'].invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.emailService
      .verifyOtp({
        email: this.form.value.email || '',
        otp: value,
      })
      .pipe(
        first(),
        finalize(() => (this.isLoading = false)),
      )
      .subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Success',
            detail: 'Email confirmed',
          });
          this.closeDialog();
          localStorage.setItem('email', this.form.value.email || '');
          this.router.navigate(['/family-details']);
        },
        error: () => {
          this.form.controls['otp'].setErrors({
            customError: 'OTP is invalid',
          });
          this.form.markAllAsTouched();
        },
      });
  }

  public closeDialog(): void {
    this.ref.close();
  }

  ngOnInit(): void {
    this.form.controls.otp.valueChanges.subscribe((value) => {
      if (value && value.length === 6) {
        this.onConfirm(value);
      }
    });
  }
}
