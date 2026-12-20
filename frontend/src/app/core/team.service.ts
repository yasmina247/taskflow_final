import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, tap, throwError } from 'rxjs';
import { Member } from './models';

const API = 'http://localhost:8080/api';

@Injectable({ providedIn: 'root' })
export class TeamService {
  private http = inject(HttpClient);

  // copie locale, utilisée par le Kanban pour la liste « Assigné à »
  members: Member[] = [];

  list(projectId: number): Observable<Member[]> {
    return this.http.get<Member[]>(`${API}/projects/${projectId}/members`).pipe(
      tap(m => (this.members = m)),
      catchError(e => this.fail(e))
    );
  }

  add(projectId: number, email: string): Observable<Member> {
    return this.http
      .post<Member>(`${API}/projects/${projectId}/members`, { email })
      .pipe(catchError(e => this.fail(e)));
  }

  remove(projectId: number, userId: number): Observable<void> {
    return this.http
      .delete<void>(`${API}/projects/${projectId}/members/${userId}`)
      .pipe(catchError(e => this.fail(e)));
  }

  private fail(err: HttpErrorResponse) {
    const message =
      err.status === 0
        ? 'Serveur injoignable. Le backend est-il démarré ?'
        : err.error?.message ?? 'Une erreur est survenue.';
    return throwError(() => new Error(message));
  }
}