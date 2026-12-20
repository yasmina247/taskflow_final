package com.taskflow.project;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProjectRepository extends JpaRepository<Project, Long> {
    @Query("""
           select p from Project p
           where exists (select 1 from ProjectMember pm
                         where pm.project = p and pm.user.id = :userId)
           order by p.id
           """)
    List<Project> findAllByMember(@Param("userId") Long userId);
}