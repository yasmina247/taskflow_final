package com.taskflow.stats;

import com.taskflow.stats.StatsDtos.*;
import com.taskflow.task.TaskRepository;
import com.taskflow.task.TaskStatus;
import com.taskflow.team.ProjectMemberRepository;
import com.taskflow.team.TeamService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class StatsService {
    private final TaskRepository tasks;
    private final ProjectMemberRepository members;
    private final TeamService team;

    public StatsService(TaskRepository tasks, ProjectMemberRepository members, TeamService team) {
        this.tasks = tasks;
        this.members = members;
        this.team = team;
    }

    @Transactional(readOnly = true)
    public StatsResponse get(Long projectId, Long me) {
        if (!team.isMember(projectId, me)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Vous n'êtes pas membre de ce projet.");
        }

        Map<TaskStatus, Long> byStatus = new EnumMap<>(TaskStatus.class);
        for (TaskStatus s : TaskStatus.values()) byStatus.put(s, 0L);
        for (Object[] row : tasks.countGroupedByStatus(projectId)) {
            byStatus.put((TaskStatus) row[0], (Long) row[1]);
        }

        Map<Long, Long> perUser = new HashMap<>();
        for (Object[] row : tasks.countGroupedByAssignee(projectId)) {
            perUser.put((Long) row[0], (Long) row[1]);
        }
        List<MemberCount> byMember = members.findByProjectId(projectId).stream()
                .map(m -> new MemberCount(m.getUser().getId(), m.getUser().getFullName(),
                        perUser.getOrDefault(m.getUser().getId(), 0L)))
                .toList();

        long total = byStatus.values().stream().mapToLong(Long::longValue).sum();
        long late = tasks.countByProjectIdAndStatusNotAndDueDateBefore(
                projectId, TaskStatus.DONE, LocalDate.now());

        return new StatsResponse(total, byStatus.get(TaskStatus.DONE),
                byStatus.get(TaskStatus.IN_PROGRESS), late, byStatus, byMember);
    }
}