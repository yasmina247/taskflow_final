package com.taskflow.team;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public final class TeamDtos {
    private TeamDtos() {}

    public record UserSummary(Long id, String fullName, String email) {}
    public record MemberResponse(UserSummary user, MemberRole role) {}
    public record AddMemberRequest(@NotBlank @Email String email) {}
}