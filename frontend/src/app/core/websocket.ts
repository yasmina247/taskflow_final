import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Client } from '@stomp/stompjs';
import { Task } from './models';
import { AuthService } from './auth.service';

export interface TaskEvent {
  type: 'CREATED' | 'UPDATED' | 'MOVED' | 'DELETED';
  task: Task;
}

@Injectable({ providedIn: 'root' })
export class Websocket {
  private auth = inject(AuthService);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** Écoute les tâches d'un projet. Retourne la fonction de déconnexion. */
  watchTasks(projectId: number, onEvent: (e: TaskEvent) => void): () => void {
    if (!this.isBrowser) return () => {};

    const client = new Client({
      brokerURL: 'ws://localhost:8080/ws',
      reconnectDelay: 5000,
      beforeConnect: () => {
        // token relu à chaque (re)connexion
        client.connectHeaders = { Authorization: `Bearer ${this.auth.token ?? ''}` };
      },
      onConnect: () => {
        client.subscribe(`/topic/projects/${projectId}/tasks`, msg =>
          onEvent(JSON.parse(msg.body) as TaskEvent)
        );
      }
    });
    client.activate();
    return () => client.deactivate();
  }
}