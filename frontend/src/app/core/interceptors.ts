import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';
import { SILENT } from './http-context';
import { ToastService } from './toast.service';

/** Shows the API's error message, so pages don't need to repeat this. */
export const errorInterceptor: HttpInterceptorFn = (request, next) => {
  const toast = inject(ToastService);
  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      if (!request.context.get(SILENT)) {
        toast.error(error.error?.message ?? 'Could not reach the server. Please try again.');
      }
      return throwError(() => error);
    }),
  );
};

/** Adds the JWT. If it has expired, gets a new one and repeats the request once. */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!request.url.startsWith(`${environment.apiUrl}/api/`)) return next(request);

  const withToken = (req: HttpRequest<unknown>) =>
    auth.accessToken ? req.clone({ setHeaders: { Authorization: `Bearer ${auth.accessToken}` } }) : req;

  return next(withToken(request)).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401 || !auth.accessToken || request.url.endsWith('/refresh-token')) {
        return throwError(() => error);
      }
      return auth.refresh().pipe(
        catchError((refreshError) => {
          if (refreshError.status === 401) router.navigateByUrl('/login');
          return throwError(() => error);
        }),
        switchMap(() => next(withToken(request))),
      );
    }),
  );
};
