import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, map, of, shareReplay, switchMap, tap, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { SILENT } from './http-context';
import { ApiResponse, User } from './models';

const SESSION_KEY = 'hasSession';

/**
 * The access token lives only in memory. The refresh token is an HttpOnly cookie that
 * JavaScript can't read, so a script injected into the page can't steal it.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/api/user`;
  private refreshing$?: Observable<string>;

  private token: string | null = null;
  private readonly currentUser = signal<User | null>(null);

  readonly user = this.currentUser.asReadonly();
  readonly isLoggedIn = computed(() => this.currentUser() !== null);
  readonly isAdmin = computed(() => this.currentUser()?.role === 'ADMIN');

  get accessToken(): string | null {
    return this.token;
  }

  /** Runs once at start-up, so a page reload keeps the user logged in. */
  restoreSession(): Observable<unknown> {
    if (!this.hasSessionHint()) return of(null);
    return this.refresh().pipe(
      switchMap(() => this.loadUser()),
      catchError(() => of(null)),
    );
  }

  login(email: string, password: string): Observable<User> {
    return this.http
      .post<ApiResponse<{ accessToken: string }>>(`${this.url}/login`, { email, password }, { withCredentials: true })
      .pipe(
        tap((response) => this.setToken(response.data.accessToken)),
        switchMap(() => this.loadUser()),
      );
  }

  /** Calls made at the same time share one request. */
  refresh(): Observable<string> {
    this.refreshing$ ??= this.http
      .post<ApiResponse<{ accessToken: string }>>(`${this.url}/refresh-token`, {}, {
        withCredentials: true,
        context: new HttpContext().set(SILENT, true),
      })
      .pipe(
        map((response) => response.data.accessToken),
        tap((token) => this.setToken(token)),
        catchError((error) => {
          if (error.status === 401) this.clear();
          return throwError(() => error);
        }),
        finalize(() => (this.refreshing$ = undefined)),
        shareReplay(1),
      );
    return this.refreshing$;
  }

  logout(): Observable<ApiResponse> {
    return this.http
      .post<ApiResponse>(`${this.url}/logout`, {}, { withCredentials: true })
      .pipe(tap(() => this.clear()));
  }

  register(body: { name: string; email: string; password: string }): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.url}/register`, body);
  }

  verifyEmail(code: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.url}/verify-email`, { code });
  }

  forgotPassword(email: string): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.url}/forgot-password`, { email });
  }

  verifyOtp(email: string, otp: string): Observable<ApiResponse<{ resetToken: string }>> {
    return this.http.put<ApiResponse<{ resetToken: string }>>(`${this.url}/verify-forgot-password-otp`, { email, otp });
  }

  resetPassword(body: { email: string; resetToken: string; newPassword: string; confirmPassword: string }): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.url}/reset-password`, body);
  }

  updateProfile(body: { name: string; email: string; mobile: string }): Observable<ApiResponse<User>> {
    return this.http
      .put<ApiResponse<User>>(`${this.url}/update-user`, body)
      .pipe(tap((response) => this.currentUser.set(response.data)));
  }

  uploadAvatar(file: File): Observable<ApiResponse<{ avatar: string }>> {
    const form = new FormData();
    form.append('avatar', file);
    return this.http
      .put<ApiResponse<{ avatar: string }>>(`${this.url}/upload-avatar`, form)
      .pipe(tap(({ data }) => this.currentUser.update((user) => user && { ...user, avatar: data.avatar })));
  }

  private loadUser(): Observable<User> {
    return this.http.get<ApiResponse<User>>(`${this.url}/user-details`).pipe(
      map((response) => response.data),
      tap((user) => this.currentUser.set(user)),
    );
  }

  private setToken(token: string): void {
    this.token = token;
    this.saveSessionHint(true);
  }

  private clear(): void {
    this.token = null;
    this.currentUser.set(null);
    this.saveSessionHint(false);
  }

  // Not a secret. It only avoids a needless refresh call for visitors who never logged in.
  private hasSessionHint(): boolean {
    try {
      return localStorage.getItem(SESSION_KEY) === '1';
    } catch {
      return true;
    }
  }

  private saveSessionHint(value: boolean): void {
    try {
      value ? localStorage.setItem(SESSION_KEY, '1') : localStorage.removeItem(SESSION_KEY);
    } catch {
      // Storage is blocked. The app still works.
    }
  }
}
