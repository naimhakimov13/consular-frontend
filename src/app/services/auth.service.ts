import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';

import { Observable } from 'rxjs';

import { AuthResponse } from '../models/auth.response';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private httpClient = inject(HttpClient);
  private router = inject(Router);

  login(email: string, password: string): Observable<AuthResponse> {
    return this.httpClient.post<AuthResponse>('/auth/login', {
      email,
      password,
    });
  }

  refreshToken(refreshToken: string): Observable<AuthResponse> {
    return this.httpClient.post<AuthResponse>('/auth/refresh-token', {
      refreshToken,
    });
  }

  logout(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    this.router.navigate(['/family-details']);
    window.location.reload();
  }

  get isLoggedIn(): boolean {
    return !!localStorage.getItem('accessToken');
  }
}
