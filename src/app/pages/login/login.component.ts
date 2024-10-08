import { Component, inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { CardModule } from 'primeng/card';
import { Button } from 'primeng/button';

import { AuthService } from '../../services/auth.service';
import { FormFieldComponent } from '../../shared';
import { Router } from '@angular/router';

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

  onSubmit(): void {
    const { email, password } = this.form.value;

    if (!this.form.valid || !email || !password) {
      return;
    }

    this.authService.login(email, password).subscribe((data) => {
      localStorage.setItem('accessToken', data.token);
      localStorage.setItem('refreshToken', data.refreshToken);
      this.router.navigate(['/list-of-application']);
    });
  }
}
