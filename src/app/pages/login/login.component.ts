import { Component, DestroyRef, inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';

import { Button } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';

import { AuthService } from '../../services/auth.service';
import { FormFieldComponent } from '../../shared';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    FormFieldComponent,
    FormsModule,
    InputTextModule,
    ReactiveFormsModule,
    CardModule,
    Button,
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  public form = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [
      Validators.required,
      Validators.minLength(6),
    ]),
  });

  private authService = inject(AuthService);
  private router = inject(Router);
  public isLoading: boolean = false;
  private destroyRef = inject(DestroyRef);

  onSubmit(): void {
    const { email, password } = this.form.value;

    if (this.form.invalid || !email || !password) {
      return;
    }

    this.isLoading = true;

    this.authService
      .login(email, password)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => (this.isLoading = false)),
      )
      .subscribe((data) => {
        localStorage.setItem('accessToken', data.token);
        localStorage.setItem('refreshToken', data.refreshToken);
        this.router.navigate(['/application']);
      });
  }
}
