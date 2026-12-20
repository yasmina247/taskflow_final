import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { TaskStatus } from './models';

export interface MemberCount {
  userId: number;
  fullName: string;
  count: number;
}

export interface Stats {
  total: number;
  done: number;
  inProgress: number;
  late: number;
  byStatus: Record<TaskStatus, number>;
  byMember: MemberCount[];
}

const API = 'http://localhost:8080/api/projects';

@Injectable({ providedIn: 'root' })
export class StatsService {
  private http = inject(HttpClient);

  get(projectId: number): Observable<Stats> {
    return this.http.get<Stats>(`${API}/${projectId}/stats`).pipe(catchError(e => this.fail(e)));
  }

  private fail(err: HttpErrorResponse) {
    const message =
      err.status === 0
        ? 'Serveur injoignable. Le backend est-il démarré ?'
        : err.error?.message ?? 'Une erreur est survenue.';
    return throwError(() => new Error(message));
  }
}