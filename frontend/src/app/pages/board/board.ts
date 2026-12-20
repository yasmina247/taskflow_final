import { DatePipe, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChangeDetectorRef, Component, OnDestroy, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
  CdkDragDrop, CdkDrag, CdkDropList, CdkDropListGroup,
  moveItemInArray, transferArrayItem
} from '@angular/cdk/drag-drop';
import { TeamService } from '../../core/team.service';
import { TaskPayload, TaskService } from '../../core/task.service';
import { TaskEvent, Websocket } from '../../core/websocket';
import { Priority, Task, TaskStatus } from '../../core/models';
import { ProjectService } from '../../core/project.service';

interface Column {
  status: TaskStatus;
  title: string;
  tasks: Task[];
}

@Component({
  selector: 'app-board',
  imports: [CdkDropListGroup, CdkDropList, CdkDrag, DatePipe, FormsModule],
  templateUrl: './board.html',
  styleUrl: './board.scss'
})
export class Board implements OnInit, OnDestroy {
  private team = inject(TeamService);
  private api = inject(TaskService);
  private ws = inject(Websocket);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private stopWatching: () => void = () => {};
  private projectApi = inject(ProjectService);
  projectName = '';

  projectId = Number(this.route.snapshot.paramMap.get('id'));
  error = '';
  showForm = false;
  editingTask: Task | null = null;
  form = this.emptyForm();

  columns: Column[] = [
    { status: 'TODO', title: 'À faire', tasks: [] },
    { status: 'IN_PROGRESS', title: 'En cours', tasks: [] },
    { status: 'IN_REVIEW', title: 'En revue', tasks: [] },
    { status: 'DONE', title: 'Terminé', tasks: [] }
  ];

  get members() {
    return this.team.members.map(m => m.user);
  }

  ngOnInit() {
    if (!this.isBrowser) return; // pas de token côté SSR
    this.projectApi.get(this.projectId).subscribe({
      next: p => { this.projectName = p.name; this.cdr.markForCheck(); },
      error: () => {}
    });
    this.team.list(this.projectId).subscribe({
      next: () => this.cdr.markForCheck(),
      error: () => {}
    });
    this.load();
    this.stopWatching = this.ws.watchTasks(this.projectId, e => this.onRemoteEvent(e));
  }

  ngOnDestroy() {
    this.stopWatching();
  }

  load() {
    this.api.list(this.projectId).subscribe({
      next: tasks => {
        this.columns.forEach(c => (c.tasks = tasks.filter(t => t.status === c.status)));
        this.cdr.markForCheck();
      },
      error: (e: Error) => this.fail(e)
    });
  }

  private onRemoteEvent(e: TaskEvent) {
    const id = e.task.id;
    const current = this.columns.find(c => c.tasks.some(t => t.id === id));

    if (e.type === 'DELETED') {
      if (current) current.tasks = current.tasks.filter(t => t.id !== id);
    } else if (current && current.status === e.task.status) {
      // déjà dans la bonne colonne : on met à jour les données sans changer la position
      const i = current.tasks.findIndex(t => t.id === id);
      current.tasks[i] = e.task;
    } else {
      if (current) current.tasks = current.tasks.filter(t => t.id !== id);
      this.columns.find(c => c.status === e.task.status)?.tasks.push(e.task);
    }
    this.cdr.markForCheck();
  }

  private emptyForm() {
    return {
      title: '',
      priority: 'MEDIUM' as Priority,
      status: 'TODO' as TaskStatus,
      assigneeId: null as number | null,
      dueDate: ''
    };
  }

  openForm() {
    this.editingTask = null;
    this.form = this.emptyForm();
    this.showForm = true;
  }

  openEdit(task: Task) {
    this.editingTask = task;
    this.form = {
      title: task.title,
      priority: task.priority,
      status: task.status,
      assigneeId: task.assignee?.id ?? null,
      dueDate: task.dueDate ?? ''
    };
    this.showForm = true;
  }

  closeForm() {
    this.showForm = false;
    this.editingTask = null;
  }

  save() {
    if (!this.form.title.trim()) return;
    const body: TaskPayload = {
      title: this.form.title.trim(),
      status: this.form.status,
      priority: this.form.priority,
      assigneeId: this.form.assigneeId ? Number(this.form.assigneeId) : null,
      dueDate: this.form.dueDate || null
    };
    const request = this.editingTask
      ? this.api.update(this.projectId, this.editingTask.id, body)
      : this.api.create(this.projectId, body);

    request.subscribe({
      next: () => {
        this.error = '';
        this.closeForm();
        this.load();
      },
      error: (e: Error) => this.fail(e)
    });
  }

  drop(event: CdkDragDrop<Task[]>, column: Column) {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      return;
    }
    transferArrayItem(
      event.previousContainer.data,
      event.container.data,
      event.previousIndex,
      event.currentIndex
    );
    const task = event.container.data[event.currentIndex];
    task.status = column.status;
    this.api.patchStatus(this.projectId, task.id, column.status).subscribe({
      error: (e: Error) => {
        this.fail(e);
        this.load(); // annule le déplacement visuel
      }
    });
  }

  private fail(e: Error) {
    this.error = e.message;
    this.cdr.markForCheck();
  }

  priorityLabel(p: Priority): string {
    return { HIGH: 'Haute', MEDIUM: 'Moyenne', LOW: 'Basse' }[p];
  }

  initials(fullName: string): string {
    return fullName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  }
}