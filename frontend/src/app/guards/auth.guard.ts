import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { catchError, of } from 'rxjs';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // If already have user info in memory, allow immediately
  if (auth.isAuthenticated()) {
    return true;
  }

  // Otherwise, check with backend using cookie-based JWT
  return auth.checkAuth().pipe(
    catchError(() => {
      router.navigate(['/login']);
      return of(false);
    })
  );
};
