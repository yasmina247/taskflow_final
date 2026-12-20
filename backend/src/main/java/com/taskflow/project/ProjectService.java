package com.taskflow.project;

import com.taskflow.project.ProjectDtos.*;
import com.taskflow.task.TaskRepository;
import com.taskflow.task.TaskStatus;
import com.taskflow.team.TeamService;
import com.taskflow.user.User;
import com.taskflow.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ProjectService {
    private final ProjectRepository projects;
    private final UserRepository users;
    private final TaskRepository tasks;
    private final TeamService team;

    public ProjectService(ProjectRepository projects, UserRepository users,
                          TaskRepository tasks, TeamService team) {
        this.projects = projects;
        this.users = users;
        this.tasks = tasks;
        this.team = team;
    }

    @Transactional(readOnly = true)
    public List<ProjectResponse> list(Long currentUserId) {
        return projects.findAllByMember(currentUserId).stream().map(this::toResponse).toList();
    }

    @Transactional
    public ProjectResponse create(CreateProjectRequest req, Long currentUserId) {
        User creator = users.findById(currentUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Utilisateur introuvable."));
        String description = req.description() == null || req.description().isBlank()
                ? null : req.description().trim();
        Project project = projects.save(new Project(req.name().trim(), description));
        team.addOwner(project, creator);
        return toResponse(project);
    }

    @Transactional(readOnly = true)
    public ProjectResponse get(Long projectId, Long currentUserId) {
        Project project = projects.findById(projectId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Projet introuvable."));
        if (!team.isMember(projectId, currentUserId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Vous n'êtes pas membre de ce projet.");
        }
        return toResponse(project);
    }

    private ProjectResponse toResponse(Project p) {
        return new ProjectResponse(p.getId(), p.getName(), p.getDescription(),
                tasks.countByProjectIdAndStatus(p.getId(), TaskStatus.DONE),
                tasks.countByProjectId(p.getId()));
    }
}