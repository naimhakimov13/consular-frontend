import {
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';

import { environment } from '../../environments/environment';

export const authenticationInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
) => {
  const userToken = localStorage.getItem('accessToken');
  const emailApis = ['/send-email', '/verify-otp'];
  const apiUrl = emailApis.includes(req.url)
    ? environment.emailApi
    : environment.apiUrl;
  const modifiedRequest = req.clone({
    url: `${apiUrl}${req.url}`,
    headers: req.headers.set('Authorization', `Bearer ${userToken}`),
  });
  return next(modifiedRequest);
};
