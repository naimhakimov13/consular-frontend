import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Params, Router } from '@angular/router';

import { catchError, EMPTY, switchMap, tap } from 'rxjs';

import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

import { EmailService } from '../../services/email.service';

@Component({
  standalone: true,
  imports: [ToastModule],
  selector: 'app-verify-email',
  template: '<p-toast />',
  providers: [MessageService],
})
export class VerifyEmailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private messageService = inject(MessageService);
  private emailService = inject(EmailService);
  private router = inject(Router);

  ngOnInit(): void {
    this.route.queryParams
      .pipe(
        tap((queryParams) => this.handleInvalidLink(queryParams)),
        switchMap((queryParams) => this.verifyEmail(queryParams)),
      )
      .subscribe(() => {
        this.showMessage('success', 'Email verified successfully');
        setTimeout(() => this.router.navigate(['/family-details']), 1000);
      });
  }

  private handleInvalidLink(queryParams: any): void {
    if (!queryParams.email && !queryParams.otp) {
      this.showMessage('error', 'Invalid link');
      this.redirect();
    }
  }

  private verifyEmail(queryParams: Params): any {
    if (queryParams['email'] && queryParams['otp']) {
      return this.emailService
        .verifyOtp(queryParams)
        .pipe(
          tap(() => {
            localStorage.setItem('email', queryParams['email']);
          }),
        )
        .pipe(catchError((error) => this.handleError(error)));
    }
    return EMPTY;
  }

  private handleError(error: any): any {
    this.showMessage('error', error.error.detail || 'Failed to verify email');
    this.redirect();
    return EMPTY;
  }

  private redirect(): void {
    setTimeout(() => this.router.navigate(['/']), 1000);
  }

  private showMessage(severity: string, detail: string): void {
    this.messageService.add({
      severity,
      summary: severity.charAt(0).toUpperCase() + severity.slice(1),
      detail,
    });
  }
}
