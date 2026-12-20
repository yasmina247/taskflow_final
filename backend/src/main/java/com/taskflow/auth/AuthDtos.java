package com.taskflow.auth;

import com.taskflow.team.TeamDtos.UserSummary;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class AuthDtos {
    private AuthDtos() {}

    public record LoginRequest(
            @NotBlank(message = "L'email est obligatoire.") @Email(message = "Email invalide.") String email,
            @NotBlank(message = "Le mot de passe est obligatoire.") String password) {}

    public record RegisterRequest(
            @NotBlank(message = "Le nom complet est obligatoire.") String fullName,
            @NotBlank(message = "L'email est obligatoire.") @Email(message = "Email invalide.") String email,
            @NotBlank(message = "Le mot de passe est obligatoire.")
            @Size(min = 4, message = "Mot de passe : 4 caractères minimum.") String password) {}

    public record AuthResponse(String token, UserSummary user) {}
}