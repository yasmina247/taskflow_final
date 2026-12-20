package com.taskflow.config;

import com.taskflow.project.*;
import com.taskflow.team.TeamService;
import com.taskflow.user.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DevDataSeeder implements CommandLineRunner {
    private final UserRepository users;
    private final ProjectRepository projects;
    private final TeamService team;
    private final PasswordEncoder encoder;

    public DevDataSeeder(UserRepository users, ProjectRepository projects,
                         TeamService team, PasswordEncoder encoder) {
        this.users = users;
        this.projects = projects;
        this.team = team;
        this.encoder = encoder;
    }

    @Override
    public void run(String... args) {
        if (users.count() > 0) return;
        String hash = encoder.encode("1234");
        User amine = users.save(new User("Amine Berrada", "amine@example.com", hash));
        users.save(new User("Sara Lahlou", "sara@example.com", hash));
        users.save(new User("Youssef Kabbaj", "youssef@example.com", hash));
        Project alpha = projects.save(new Project("Projet Alpha", "Plateforme de gestion de projets collaborative."));
        team.addOwner(alpha, amine);
    }
}