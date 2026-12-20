import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { Priority, Task, TaskStatus } from './models';

export interface TaskPayload {
  title: string;
  status: TaskStatus;
  priority: Priority;
  assigneeId: number | null;
  dueDate: string | null;
}

const API = 'http://localhost:8080/api/projects';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private http = inject(HttpClient);

  list(projectId: number): Observable<Task[]> {
    return this.http.get<Task[]>(`${API}/${projectId}/tasks`).pipe(catchError(e => this.fail(e)));
  }

  create(projectId: number, body: TaskPayload): Observable<Task> {
    return this.http.post<Task>(`${API}/${projectId}/tasks`, body).pipe(catchError(e => this.fail(e)));
  }

  update(projectId: number, taskId: number, body: TaskPayload): Observable<Task> {
    return this.http.put<Task>(`${API}/${projectId}/tasks/${taskId}`, body).pipe(catchError(e => this.fail(e)));
  }

  patchStatus(projectId: number, taskId: number, status: TaskStatus): Observable<Task> {
    return this.http
      .patch<Task>(`${API}/${projectId}/tasks/${taskId}/status`, { status })
      .pipe(catchError(e => this.fail(e)));
  }

  remove(projectId: number, taskId: number): Observable<void> {
    return this.http.delete<void>(`${API}/${projectId}/tasks/${taskId}`).pipe(catchError(e => this.fail(e)));
  }

  private fail(err: HttpErrorResponse) {
    const message =
      err.status === 0
        ? 'Serveur injoignable. Le backend est-il démarré ?'
        : err.error?.message ?? 'Une erreur est survenue.';
    return throwError(() => new Error(message));
  }
}