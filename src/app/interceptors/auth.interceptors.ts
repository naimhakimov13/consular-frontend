import {
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { inject } from '@angular/core';

import { catchError } from 'rxjs';

import { environment } from '../../environments/environment';
import { AuthService } from '../services/auth.service';

export const authenticationInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
) => {
  const authService = inject(AuthService);

  const userToken = localStorage.getItem('accessToken');
  const modifiedRequest = req.clone({
    url: `${environment.apiUrl}${req.url}`,
    headers: req.headers.set('Authorization', `Bearer ${userToken}`),
  });
  return next(modifiedRequest).pipe(
    catchError((err) => {
      if (err.status === 401) {
        authService.logout();
      }
      return next(err);
    }),
  );
};
