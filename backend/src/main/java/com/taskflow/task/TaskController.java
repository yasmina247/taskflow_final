package com.taskflow.task;

import com.taskflow.task.TaskDtos.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects/{projectId}/tasks")
public class TaskController {
    private final TaskService service;

    public TaskController(TaskService service) {
        this.service = service;
    }

    @GetMapping
    public List<TaskResponse> list(@PathVariable Long projectId, @AuthenticationPrincipal Long me) {
        return service.list(projectId, me);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TaskResponse create(@PathVariable Long projectId,
                               @Valid @RequestBody TaskRequest body,
                               @AuthenticationPrincipal Long me) {
        return service.create(projectId, body, me);
    }

    @PutMapping("/{taskId}")
    public TaskResponse update(@PathVariable Long projectId, @PathVariable Long taskId,
                               @Valid @RequestBody TaskRequest body,
                               @AuthenticationPrincipal Long me) {
        return service.update(projectId, taskId, body, me);
    }

    @PatchMapping("/{taskId}/status")
    public TaskResponse updateStatus(@PathVariable Long projectId, @PathVariable Long taskId,
                                     @Valid @RequestBody StatusRequest body,
                                     @AuthenticationPrincipal Long me) {
        return service.updateStatus(projectId, taskId, body.status(), me);
    }

    @DeleteMapping("/{taskId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long projectId, @PathVariable Long taskId,
                       @AuthenticationPrincipal Long me) {
        service.delete(projectId, taskId, me);
    }
}