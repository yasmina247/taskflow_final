package com.taskflow.task;

import com.taskflow.project.Project;
import com.taskflow.project.ProjectRepository;
import com.taskflow.task.TaskDtos.*;
import com.taskflow.team.TeamDtos.UserSummary;
import com.taskflow.team.TeamService;
import com.taskflow.user.User;
import com.taskflow.user.UserRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class TaskService {
    private final TaskRepository tasks;
    private final ProjectRepository projects;
    private final UserRepository users;
    private final TeamService team;
    private final ApplicationEventPublisher events;

    public TaskService(TaskRepository tasks, ProjectRepository projects, UserRepository users,
                       TeamService team, ApplicationEventPublisher events) {
        this.tasks = tasks;
        this.projects = projects;
        this.users = users;
        this.team = team;
        this.events = events;
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> list(Long projectId, Long me) {
        requireMember(projectId, me);
        return tasks.findByProjectIdOrderByPositionAscIdAsc(projectId).stream()
                .map(TaskService::toResponse).toList();
    }

    @Transactional
    public TaskResponse create(Long projectId, TaskRequest req, Long me) {
        requireMember(projectId, me);
        Project project = projects.findById(projectId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Projet introuvable."));
        Task task = new Task(project, req.title().trim());
        apply(task, req, projectId);
        if (req.status() != null) task.setStatus(req.status());
        task.setPosition((int) tasks.countByProjectIdAndStatus(projectId, task.getStatus()));
        TaskResponse res = toResponse(tasks.save(task));
        events.publishEvent(new TaskEvent(projectId, "CREATED", res));
        return res;
    }

    @Transactional
    public TaskResponse update(Long projectId, Long taskId, TaskRequest req, Long me) {
        requireMember(projectId, me);
        Task task = find(projectId, taskId);
        apply(task, req, projectId);
        boolean moved = req.status() != null && req.status() != task.getStatus();
        if (moved) moveTo(task, req.status());
        TaskResponse res = toResponse(task);
        events.publishEvent(new TaskEvent(projectId, moved ? "MOVED" : "UPDATED", res));
        return res;
    }

    @Transactional
    public TaskResponse updateStatus(Long projectId, Long taskId, TaskStatus status, Long me) {
        requireMember(projectId, me);
        Task task = find(projectId, taskId);
        if (task.getStatus() != status) moveTo(task, status);
        TaskResponse res = toResponse(task);
        events.publishEvent(new TaskEvent(projectId, "MOVED", res));
        return res;
    }

    @Transactional
    public void delete(Long projectId, Long taskId, Long me) {
        requireMember(projectId, me);
        Task task = find(projectId, taskId);
        TaskResponse res = toResponse(task); // construit avant la suppression
        tasks.delete(task);
        events.publishEvent(new TaskEvent(projectId, "DELETED", res));
    }

    private void moveTo(Task task, TaskStatus status) {
        task.setPosition((int) tasks.countByProjectIdAndStatus(task.getProject().getId(), status));
        task.setStatus(status);
    }

    private void apply(Task task, TaskRequest req, Long projectId) {
        task.setTitle(req.title().trim());
        task.setDescription(req.description() == null || req.description().isBlank()
                ? null : req.description().trim());
        if (req.priority() != null) task.setPriority(req.priority());
        task.setDueDate(req.dueDate());
        task.setAssignee(resolveAssignee(projectId, req.assigneeId()));
    }

    private User resolveAssignee(Long projectId, Long assigneeId) {
        if (assigneeId == null) return null;
        if (!team.isMember(projectId, assigneeId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "La personne assignée doit être membre du projet.");
        }
        return users.findById(assigneeId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable."));
    }

    private Task find(Long projectId, Long taskId) {
        return tasks.findByIdAndProjectId(taskId, projectId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Tâche introuvable."));
    }

    private void requireMember(Long projectId, Long userId) {
        if (!team.isMember(projectId, userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Vous n'êtes pas membre de ce projet.");
        }
    }

    public static TaskResponse toResponse(Task t) {
        User a = t.getAssignee();
        UserSummary assignee = a == null ? null : new UserSummary(a.getId(), a.getFullName(), a.getEmail());
        return new TaskResponse(t.getId(), t.getTitle(), t.getDescription(), t.getStatus(),
                t.getPriority(), assignee, t.getDueDate());
    }
}