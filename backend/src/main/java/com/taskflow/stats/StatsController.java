package com.taskflow.stats;

import com.taskflow.stats.StatsDtos.StatsResponse;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/projects/{projectId}/stats")
public class StatsController {
    private final StatsService service;

    public StatsController(StatsService service) {
        this.service = service;
    }

    @GetMapping
    public StatsResponse get(@PathVariable Long projectId, @AuthenticationPrincipal Long me) {
        return service.get(projectId, me);
    }
}