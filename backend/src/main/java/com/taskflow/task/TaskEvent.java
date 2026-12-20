package com.taskflow.task;

import com.taskflow.task.TaskDtos.TaskResponse;

public record TaskEvent(Long projectId, String type, TaskResponse task) {}