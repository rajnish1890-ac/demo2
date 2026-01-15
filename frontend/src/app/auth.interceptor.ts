import { HttpInterceptorFn } from '@angular/common/http';

// Ensure cookies (with JWT) are sent with every HTTP request
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const reqWithCredentials = req.clone({
    withCredentials: true,
  });

  return next(reqWithCredentials);
};

