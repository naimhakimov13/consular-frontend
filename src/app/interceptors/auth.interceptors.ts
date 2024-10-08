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
  const modifiedRequest = req.clone({
    url: `${environment.apiUrl}${req.url}`,
    headers: req.headers.set('Authorization', `Bearer ${userToken}`),
  });
  return next(modifiedRequest);
};
// };
