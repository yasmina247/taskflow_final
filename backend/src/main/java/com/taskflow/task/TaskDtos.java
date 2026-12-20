package com.taskflow.task;

import com.taskflow.team.TeamDtos.UserSummary;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public final class TaskDtos {
    private TaskDtos() {}

    public record TaskRequest(
            @NotBlank(message = "Le titre est obligatoire.")
            @Size(max = 255, message = "Titre trop long (255 caractères max).") String title,
            @Size(max = 2000, message = "Description trop longue (2000 caractères max).") String description,
            TaskStatus status,
            Priority priority,
            Long assigneeId,
            LocalDate dueDate) {}

    public record StatusRequest(@NotNull(message = "Le statut est obligatoire.") TaskStatus status) {}

    public record TaskResponse(Long id, String title, String description, TaskStatus status,
                               Priority priority, UserSummary assignee, LocalDate dueDate) {}
}