package com.taskflow.team;

import com.taskflow.team.TeamDtos.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects/{projectId}/members")
public class TeamController {
    private final TeamService service;

    public TeamController(TeamService service) {
        this.service = service;
    }

    @GetMapping
    public List<MemberResponse> list(@PathVariable Long projectId,
                                     @AuthenticationPrincipal Long me) {
        return service.list(projectId, me);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MemberResponse add(@PathVariable Long projectId,
                              @Valid @RequestBody AddMemberRequest body,
                              @AuthenticationPrincipal Long me) {
        return service.add(projectId, body.email(), me);
    }

    @DeleteMapping("/{userId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(@PathVariable Long projectId,
                       @PathVariable Long userId,
                       @AuthenticationPrincipal Long me) {
        service.remove(projectId, userId, me);
    }
}