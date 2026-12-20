package com.taskflow.stats;

import com.taskflow.task.TaskStatus;

import java.util.List;
import java.util.Map;

public final class StatsDtos {
    private StatsDtos() {}

    public record MemberCount(Long userId, String fullName, long count) {}

    public record StatsResponse(long total, long done, long inProgress, long late,
                                Map<TaskStatus, Long> byStatus, List<MemberCount> byMember) {}
}