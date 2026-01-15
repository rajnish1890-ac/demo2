import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { catchError, map, of } from 'rxjs';

// Guard for routes that should only be accessible when NOT authenticated
export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isAuthenticated()) {
    router.navigate(['/welcome']);
    return false;
  }

  // Check with backend in case there is a valid cookie session
  return auth.checkAuth().pipe(
    map(() => {
      router.navigate(['/welcome']);
      return false;
    }),
    catchError(() => of(true))
  );
};

