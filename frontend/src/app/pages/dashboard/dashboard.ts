import { ChangeDetectorRef, Component, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { StatsService } from '../../core/stats.service';
import { ProjectService } from '../../core/project.service';

interface Stat {
  label: string;
  value: number;
  color: string;
}

interface Bar {
  label: string;
  value: number;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard implements OnInit {
  private service = inject(StatsService);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private projectApi = inject(ProjectService);
  projectName = '';

  projectId = Number(this.route.snapshot.paramMap.get('id'));
  error = '';

  stats: Stat[] = [
    { label: 'Tâches totales', value: 0, color: 'var(--text)' },
    { label: 'Terminées', value: 0, color: '#166534' },
    { label: 'En cours', value: 0, color: '#4338CA' },
    { label: 'En retard', value: 0, color: '#B42318' }
  ];
  byStatus: Bar[] = [];
  byMember: Bar[] = [];

  private maxStatus = 1;
  private maxMember = 1;

  ngOnInit() {
    if (!this.isBrowser) return;
    this.projectApi.get(this.projectId).subscribe({
      next: p => { this.projectName = p.name; this.cdr.markForCheck(); },
      error: () => {}
    });
    this.load();
  }

  load() {
    this.service.get(this.projectId).subscribe({
      next: s => {
        this.stats[0].value = s.total;
        this.stats[1].value = s.done;
        this.stats[2].value = s.inProgress;
        this.stats[3].value = s.late;
        this.byStatus = [
          { label: 'À faire', value: s.byStatus.TODO },
          { label: 'En cours', value: s.byStatus.IN_PROGRESS },
          { label: 'En revue', value: s.byStatus.IN_REVIEW },
          { label: 'Terminé', value: s.byStatus.DONE }
        ];
        this.byMember = s.byMember.map(m => ({ label: m.fullName, value: m.count }));
        this.maxStatus = Math.max(1, ...this.byStatus.map(b => b.value));
        this.maxMember = Math.max(1, ...this.byMember.map(b => b.value));
        this.error = '';
        this.cdr.markForCheck();
      },
      error: (e: Error) => {
        this.error = e.message;
        this.cdr.markForCheck();
      }
    });
  }

  statusHeight(value: number): number {
    return Math.round((value / this.maxStatus) * 100);
  }

  memberWidth(value: number): number {
    return Math.round((value / this.maxMember) * 100);
  }
}