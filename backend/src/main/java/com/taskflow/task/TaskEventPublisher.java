package com.taskflow.task;

import com.taskflow.task.TaskDtos.TaskResponse;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class TaskEventPublisher {
    public record TaskMessage(String type, TaskResponse task) {}

    private final SimpMessagingTemplate template;

    public TaskEventPublisher(SimpMessagingTemplate template) {
        this.template = template;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onTaskEvent(TaskEvent e) {
        template.convertAndSend("/topic/projects/" + e.projectId() + "/tasks",
                new TaskMessage(e.type(), e.task()));
    }
}