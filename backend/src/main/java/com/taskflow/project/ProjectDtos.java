package com.taskflow.project;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class ProjectDtos {
    private ProjectDtos() {}

    public record CreateProjectRequest(
            @NotBlank(message = "Le nom du projet est obligatoire.")
            @Size(max = 255, message = "Nom trop long (255 caractères max).") String name,
            @Size(max = 1000, message = "Description trop longue (1000 caractères max).") String description) {}

    public record ProjectResponse(Long id, String name, String description, long done, long total) {}
}