import {
  AfterViewInit, Component, ElementRef, OnDestroy, PLATFORM_ID, inject, signal
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';

interface DemoTask {
  id: number;
  title: string;
  col: number; // 0 à 3
  priority: 'HAUTE' | 'MOYENNE' | 'BASSE';
  who: string;
}

const INITIAL: DemoTask[] = [
  { id: 1, title: 'Maquette de la page d’accueil', col: 0, priority: 'HAUTE', who: 'AM' },
  { id: 2, title: 'Rédiger les tests d’API', col: 0, priority: 'MOYENNE', who: 'SR' },
  { id: 3, title: 'Authentification JWT', col: 1, priority: 'HAUTE', who: 'SR' },
  { id: 4, title: 'Composant Kanban', col: 1, priority: 'HAUTE', who: 'AM' },
  { id: 5, title: 'Page de connexion', col: 2, priority: 'MOYENNE', who: 'YS' },
  { id: 6, title: 'Initialiser le dépôt Git', col: 3, priority: 'BASSE', who: 'YS' }
];

@Component({
  selector: 'app-landing',
  imports: [RouterLink],
  templateUrl: './landing.html',
  styleUrl: './landing.scss'
})
export class Landing implements AfterViewInit, OnDestroy {
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private observer?: IntersectionObserver;

  readonly columns = ['À faire', 'En cours', 'En revue', 'Terminé'];
  tasks = signal<DemoTask[]>(INITIAL.map(t => ({ ...t })));
  year = new Date().getFullYear();

  ngAfterViewInit() {
    if (!this.isBrowser || !('IntersectionObserver' in window)) return;
    this.observer = new IntersectionObserver(
      entries => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            this.observer?.unobserve(e.target);
          }
        }
      },
      { threshold: 0.12 }
    );
    this.host.nativeElement.querySelectorAll('.reveal').forEach(el => {
      el.classList.add('pre');
      this.observer!.observe(el);
    });
  }

  ngOnDestroy() {
    this.observer?.disconnect();
  }

  tasksOf(col: number): DemoTask[] {
    return this.tasks().filter(t => t.col === col);
  }

  // démo : un clic sur une carte la fait avancer d'une colonne
  advance(task: DemoTask) {
    this.tasks.update(list =>
      list.map(t => (t.id === task.id ? { ...t, col: (t.col + 1) % 4 } : t))
    );
  }

  reset() {
    this.tasks.set(INITIAL.map(t => ({ ...t })));
  }

  go(event: Event, id: string) {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }
}