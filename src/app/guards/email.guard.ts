import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const emailGuard: CanActivateFn = (route, state) => {
  const email = localStorage.getItem('email');
  const router = inject(Router);
  if (!email) {
    router.navigate(['/']);
    return false;
  }

  return true;
};
