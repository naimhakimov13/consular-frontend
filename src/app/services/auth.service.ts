import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthResponse } from '../models/auth.response';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private httpClient = inject(HttpClient);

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
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    window.location.reload();
  }
}
