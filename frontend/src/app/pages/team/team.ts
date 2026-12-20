import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Member, Role } from '../../core/models';
import { AuthService } from '../../core/auth.service';
import { TeamService } from '../../core/team.service';
import { ProjectService } from '../../core/project.service';
@Component({
  selector: 'app-team',
  imports: [FormsModule],
  templateUrl: './team.html',
  styleUrl: './team.scss'
})
export class Team implements OnInit {
  private service = inject(TeamService);
  private route = inject(ActivatedRoute);
  private auth = inject(AuthService);
  private projectApi = inject(ProjectService);
  projectName = signal('');

  projectId = Number(this.route.snapshot.paramMap.get('id'));
  members = signal<Member[]>([]);
  error = signal('');
  email = '';
  isOwner = computed(() => {
    const me = this.auth.currentUser();
    return this.members().some(m => m.user.id === me?.id && m.role === 'OWNER');
  });
  ngOnInit() {
    this.load();
    this.projectApi.get(this.projectId).subscribe({
      next: p => this.projectName.set(p.name),
      error: () => {}
    });
  }
  load() {
    this.service.list(this.projectId).subscribe({
      next: m => this.members.set(m),
      error: (e: Error) => this.error.set(e.message)
    });
  }
  add() {
    const email = this.email.trim();
    if (!email) return;

    this.service.add(this.projectId, email).subscribe({
      next: () => {
        this.email = '';
        this.error.set('');
        this.load();
      },
      error: (e: Error) => this.error.set(e.message)
    });
  }
  remove(m: Member) {
    if (!confirm(`Retirer ${m.user.fullName} du projet ?`)) return;

    this.service.remove(this.projectId, m.user.id).subscribe({
      next: () => {
        this.error.set('');
        this.load();
      },
      error: (e: Error) => this.error.set(e.message)
    });
  }
  roleLabel(role: Role): string {
    return role === 'OWNER' ? 'Propriétaire' : 'Membre';
  }
  initials(fullName: string): string {
    return fullName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  }
}