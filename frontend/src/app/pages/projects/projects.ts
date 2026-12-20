import { ChangeDetectorRef, Component, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProjectCard, ProjectService } from '../../core/project.service';

@Component({
  selector: 'app-projects',
  imports: [RouterLink, FormsModule],
  templateUrl: './projects.html',
  styleUrl: './projects.scss'
})
export class Projects implements OnInit {
  private service = inject(ProjectService);
  private cdr = inject(ChangeDetectorRef);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  projects: ProjectCard[] = [];
  error = '';
  showForm = false;
  name = '';
  description = '';

  ngOnInit() {
    if (!this.isBrowser) return;
    this.load();
  }

  load() {
    this.service.list().subscribe({
      next: p => { this.projects = p; this.cdr.markForCheck(); },
      error: (e: Error) => { this.error = e.message; this.cdr.markForCheck(); }
    });
  }

  create() {
    if (!this.name.trim()) return;
    this.service.create(this.name.trim(), this.description.trim()).subscribe({
      next: () => {
        this.name = '';
        this.description = '';
        this.showForm = false;
        this.error = '';
        this.load();
      },
      error: (e: Error) => { this.error = e.message; this.cdr.markForCheck(); }
    });
  }

  progress(p: ProjectCard): number {
    return p.total === 0 ? 0 : Math.round((p.done / p.total) * 100);
  }
}