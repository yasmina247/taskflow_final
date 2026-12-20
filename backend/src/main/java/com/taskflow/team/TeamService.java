package com.taskflow.team;

import com.taskflow.project.Project;
import com.taskflow.project.ProjectRepository;
import com.taskflow.task.TaskRepository;
import com.taskflow.team.TeamDtos.*;
import com.taskflow.user.User;
import com.taskflow.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class TeamService {
    private final ProjectMemberRepository members;
    private final UserRepository users;
    private final ProjectRepository projects;
    private final TaskRepository tasks;

    public TeamService(ProjectMemberRepository members, UserRepository users,
                       ProjectRepository projects, TaskRepository tasks) {
        this.members = members;
        this.users = users;
        this.projects = projects;
        this.tasks = tasks;
    }

    @Transactional(readOnly = true)
    public List<MemberResponse> list(Long projectId, Long currentUserId) {
        requireMember(projectId, currentUserId);
        return members.findByProjectId(projectId).stream().map(this::toResponse).toList();
    }

    @Transactional
    public MemberResponse add(Long projectId, String email, Long currentUserId) {
        requireOwner(projectId, currentUserId);
        User user = users.findByEmailIgnoreCase(email.trim())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Aucun compte ne correspond à cet email."));

        if (members.existsByProjectIdAndUserId(projectId, user.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Cette personne est déjà membre du projet.");
        }
        Project project = projects.findById(projectId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Projet introuvable."));
        return toResponse(members.save(new ProjectMember(project, user, MemberRole.MEMBER)));
    }

    @Transactional
    public void remove(Long projectId, Long userId, Long currentUserId) {
        requireOwner(projectId, currentUserId);
        ProjectMember member = members.findByProjectIdAndUserId(projectId, userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Ce membre n'appartient pas au projet."));

        if (member.getRole() == MemberRole.OWNER) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Le propriétaire ne peut pas être retiré.");
        }
        tasks.unassign(projectId, userId);
        members.delete(member);
    }

    /** Appelé à la création d'un projet : le créateur devient propriétaire. */
    @Transactional
    public void addOwner(Project project, User creator) {
        members.save(new ProjectMember(project, creator, MemberRole.OWNER));
    }

    /** L'assigné d'une tâche doit être membre du projet. */
    @Transactional(readOnly = true)
    public boolean isMember(Long projectId, Long userId) {
        return members.existsByProjectIdAndUserId(projectId, userId);
    }

    private void requireMember(Long projectId, Long userId) {
        if (!members.existsByProjectIdAndUserId(projectId, userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Vous n'êtes pas membre de ce projet.");
        }
    }

    private void requireOwner(Long projectId, Long userId) {
        ProjectMember me = members.findByProjectIdAndUserId(projectId, userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.FORBIDDEN, "Vous n'êtes pas membre de ce projet."));
        if (me.getRole() != MemberRole.OWNER) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Seul le propriétaire peut gérer l'équipe.");
        }
    }

    private MemberResponse toResponse(ProjectMember m) {
        User u = m.getUser();
        return new MemberResponse(new UserSummary(u.getId(), u.getFullName(), u.getEmail()), m.getRole());
    }
}