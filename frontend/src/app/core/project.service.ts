import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';

export interface ProjectCard {
  id: number;
  name: string;
  description: string;
  done: number;
  total: number;
}

const API = 'http://localhost:8080/api/projects';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private http = inject(HttpClient);

  list(): Observable<ProjectCard[]> {
    return this.http.get<ProjectCard[]>(API).pipe(catchError(e => this.fail(e)));
  }

  get(id: number): Observable<ProjectCard> {
    return this.http.get<ProjectCard>(`${API}/${id}`).pipe(catchError(e => this.fail(e)));
  }

  create(name: string, description: string): Observable<ProjectCard> {
    return this.http.post<ProjectCard>(API, { name, description }).pipe(catchError(e => this.fail(e)));
  }

  private fail(err: HttpErrorResponse) {
    const message =
      err.status === 0
        ? 'Serveur injoignable. Le backend est-il démarré ?'
        : err.error?.message ?? 'Une erreur est survenue.';
    return throwError(() => new Error(message));
  }
}