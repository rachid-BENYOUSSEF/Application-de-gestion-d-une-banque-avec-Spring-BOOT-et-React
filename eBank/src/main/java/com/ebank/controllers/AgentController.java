package com.ebank.controllers;

import com.ebank.dto.ChangePasswordRequest;
import com.ebank.dto.ClientRequest;
import com.ebank.entities.Client;
import com.ebank.services.ClientService;
import com.ebank.services.EmailService;
import com.ebank.services.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/agent")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "http://localhost:3000")
@PreAuthorize("hasAuthority('AGENT_GUICHET')")
public class AgentController {

    private final ClientService clientService;
    private final EmailService emailService;
    private final UserService userService;

    /**
     * Créer un nouveau client
     */
    @PostMapping("/clients")
    public ResponseEntity<?> createClient(@Valid @RequestBody ClientRequest request) {
        try {
            log.info("Demande de création de client: {} {}", request.getPrenom(), request.getNom());
            
            // Création du client avec génération de login/password
            Map<String, Object> result = clientService.createClientWithCredentials(request);
            
            Client client = (Client) result.get("client");
            String login = (String) result.get("login");
            String plainPassword = (String) result.get("password");
            
            log.info("Client créé avec succès. Login: {}", login);
            log.info("Email du client: {}", client.getEmail());
            log.info("Tentative d'envoi d'email...");
            
            // Envoi de l'email (asynchrone - ne bloque pas la réponse)
            try {
                emailService.sendCredentialsEmail(client.getEmail(), login, plainPassword);
                log.info("Méthode sendCredentialsEmail appelée");
            } catch (Exception emailException) {
                log.error("Erreur lors de l'appel à sendCredentialsEmail: {}", emailException.getMessage());
            }
            
            // Réponse au frontend
            Map<String, String> response = new HashMap<>();
            response.put("message", "Client créé avec succès");
            response.put("login", login);
            response.put("clientId", client.getId().toString());
            
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
            
        } catch (RuntimeException e) {
            log.error("Erreur lors de la création du client: {}", e.getMessage());
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorResponse);
            
        } catch (Exception e) {
            log.error("Erreur interne lors de la création du client", e);
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("message", "Erreur interne du serveur");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * Récupérer tous les clients
     */
    @GetMapping("/clients")
    public ResponseEntity<List<Client>> getAllClients() {
        log.info("Récupération de tous les clients");
        List<Client> clients = clientService.getAllClients();
        return ResponseEntity.ok(clients);
    }

    /**
     * Récupérer un client par son ID
     */
    @GetMapping("/clients/{id}")
    public ResponseEntity<?> getClientById(@PathVariable Long id) {
        try {
            log.info("Récupération du client avec ID: {}", id);
            Client client = clientService.getClientById(id);
            return ResponseEntity.ok(client);
        } catch (RuntimeException e) {
            log.error("Client non trouvé: {}", e.getMessage());
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
        }
    }

    /**
     * Récupérer un client par son numéro d'identité
     */
    @GetMapping("/clients/search")
    public ResponseEntity<?> getClientByNumeroIdentite(@RequestParam String numeroIdentite) {
        try {
            log.info("Recherche du client avec numéro d'identité: {}", numeroIdentite);
            Client client = clientService.getClientByNumeroIdentite(numeroIdentite);
            return ResponseEntity.ok(client);
        } catch (RuntimeException e) {
            log.error("Client non trouvé: {}", e.getMessage());
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
        }
    }

    /**
     * Mettre à jour un client
     */
    @PutMapping("/clients/{id}")
    public ResponseEntity<?> updateClient(@PathVariable Long id, @Valid @RequestBody ClientRequest request) {
        try {
            log.info("Mise à jour du client avec ID: {}", id);
            Client updatedClient = clientService.updateClient(id, request);
            return ResponseEntity.ok(updatedClient);
        } catch (RuntimeException e) {
            log.error("Erreur lors de la mise à jour: {}", e.getMessage());
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorResponse);
        }
    }

    /**
     * Récupérer un client par son login
     */
    @GetMapping("/clients/search/login")
    public ResponseEntity<?> getClientByLogin(@RequestParam String login) {
        try {
            log.info("Recherche du client avec login: {}", login);
            Client client = clientService.getClientByLogin(login);
            return ResponseEntity.ok(client);
        } catch (RuntimeException e) {
            log.error("Client non trouvé: {}", e.getMessage());
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
        }
    }

    /**
     * Supprimer un client
     */
    @DeleteMapping("/clients/{id}")
    public ResponseEntity<?> deleteClient(@PathVariable Long id) {
        try {
            log.info("Suppression du client avec ID: {}", id);
            clientService.deleteClient(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Client supprimé avec succès");
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            log.error("Erreur lors de la suppression: {}", e.getMessage());
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
        }
    }

    /**
     * Change le mot de passe de l'agent connecté
     */
    @PostMapping("/change-password")
    public ResponseEntity<?> changePassword(
            Authentication authentication,
            @Valid @RequestBody ChangePasswordRequest request) {
        try {
            String login = authentication.getName();
            log.info("Demande de changement de mot de passe pour l'agent: {}", login);
            
            userService.changePassword(login, request.getOldPassword(), request.getNewPassword());
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "Mot de passe changé avec succès");
            return ResponseEntity.ok(response);
            
        } catch (RuntimeException e) {
            log.error("Erreur lors du changement de mot de passe: {}", e.getMessage());
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }
}