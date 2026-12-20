import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './shell.html',
  styleUrl: './shell.scss'
})
export class Shell {
  auth = inject(AuthService);
  private router = inject(Router);

  // dernier projet ouvert : les liens du menu restent valides sur la page « Projets »
  projectId = signal<number | null>(this.readProjectId());

  constructor() {
    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe(() => {
        const id = this.readProjectId();
        if (id !== null) this.projectId.set(id);
      });
  }

  logout() {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }

  private readProjectId(): number | null {
    let route = this.router.routerState.snapshot.root;
    while (route.firstChild) {
      route = route.firstChild;
      const id = route.params['id'];
      if (id) return Number(id);
    }
    return null;
  }
}