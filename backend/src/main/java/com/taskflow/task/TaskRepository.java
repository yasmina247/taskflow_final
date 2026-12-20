package com.taskflow.task;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TaskRepository extends JpaRepository<Task, Long> {
    long countByProjectId(Long projectId);

    long countByProjectIdAndStatus(Long projectId, TaskStatus status);

    long countByProjectIdAndStatusNotAndDueDateBefore(Long projectId, TaskStatus status, LocalDate date);

    @Query("select t.status, count(t) from Task t where t.project.id = :projectId group by t.status")
    List<Object[]> countGroupedByStatus(@Param("projectId") Long projectId);

    @Query("""
           select t.assignee.id, count(t) from Task t
           where t.project.id = :projectId and t.assignee is not null
           group by t.assignee.id
           """)
    List<Object[]> countGroupedByAssignee(@Param("projectId") Long projectId);

    @EntityGraph(attributePaths = "assignee")
    List<Task> findByProjectIdOrderByPositionAscIdAsc(Long projectId);

    @EntityGraph(attributePaths = "assignee")
    Optional<Task> findByIdAndProjectId(Long id, Long projectId);

    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("update Task t set t.assignee = null where t.project.id = :projectId and t.assignee.id = :userId")
    int unassign(@Param("projectId") Long projectId, @Param("userId") Long userId);
}