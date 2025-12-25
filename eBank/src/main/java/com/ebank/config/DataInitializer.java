package com.ebank.config;

import com.ebank.entities.Role;
import com.ebank.entities.User;
import com.ebank.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        log.info("🚀 Initialisation des données de test...");

        // Vérifier si des utilisateurs existent déjà
        if (userRepository.count() > 0) {
            log.info("✅ Des utilisateurs existent déjà, initialisation ignorée.");
            return;
        }

        // Créer un agent de guichet
        createUserIfNotExists("agent1", "agent123", "agent1@ebank.com", LocalDate.of(1985, 5, 15), Role.AGENT_GUICHET);
        
        // Créer un agent de guichet supplémentaire
        createUserIfNotExists("agent2", "agent123", "agent2@ebank.com", LocalDate.of(1988, 8, 20), Role.AGENT_GUICHET);
        
        // Créer un admin
        createUserIfNotExists("admin", "admin123", "admin@ebank.com", LocalDate.of(1980, 1, 10), Role.ADMIN);

        log.info("✅ Initialisation terminée : 3 utilisateurs créés");
        log.info("📋 Comptes de test disponibles :");
        log.info("   👤 Agent 1 : login=agent1, password=agent123");
        log.info("   👤 Agent 2 : login=agent2, password=agent123");
        log.info("   👤 Admin   : login=admin, password=admin123");
    }

    private void createUserIfNotExists(String login, String password, String email, LocalDate dateNaissance, Role role) {
        if (!userRepository.existsByLogin(login)) {
            User user = new User();
            user.setLogin(login);
            user.setPassword(passwordEncoder.encode(password));
            user.setEmail(email);
            user.setDateNaissance(dateNaissance);
            user.setRole(role);
            userRepository.save(user);
            log.info("✅ Utilisateur créé : {} ({})", login, role);
        }
    }
}