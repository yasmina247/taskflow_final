import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Shell } from './layout/shell/shell';
import { Projects } from './pages/projects/projects';
import { Board } from './pages/board/board';
import { Dashboard } from './pages/dashboard/dashboard';
import { Team } from './pages/team/team';
import { authGuard } from './core/auth.guard';
import { Landing } from './pages/landing/landing';
export const routes: Routes = [
  { path: '', component: Landing, pathMatch: 'full' },   // ← nouvelle route publique
  { path: 'login', component: Login },
  {
    path: '',
    component: Shell,
     canActivate: [authGuard],
    children: [
      { path: 'projects', component: Projects },
      { path: 'projects/:id/board', component: Board },
      { path: 'projects/:id/dashboard', component: Dashboard },
      { path: 'projects/:id/team', component: Team },
     
     { path: '', redirectTo: 'projects', pathMatch: 'full' }
    ]
  }
];