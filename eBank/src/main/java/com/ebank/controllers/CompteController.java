package com.ebank.controllers;

import com.ebank.dto.CompteRequest;
import com.ebank.entities.CompteBancaire;
import com.ebank.services.CompteService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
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
public class CompteController {

    private final CompteService compteService;

    /**
     * Créer un nouveau compte bancaire
     * RG_8 : Le login doit exister et correspondre à un client
     * RG_9 : Le RIB doit être valide (24 chiffres)
     * RG_10 : Le compte est créé avec statut "OUVERT"
     */
    @PostMapping("/comptes")
    public ResponseEntity<?> createCompte(@Valid @RequestBody CompteRequest request) {
        try {
            log.info("Demande de création de compte - RIB: {}, Login: {}", 
                    request.getRib(), request.getLogin());
            
            CompteBancaire compte = compteService.createCompte(request);
            
            log.info("Compte créé avec succès - ID: {}, RIB: {}", compte.getId(), compte.getRib());
            
            Map<String, Object> response = new HashMap<>();
            response.put("message", "Compte bancaire créé avec succès");
            response.put("compteId", compte.getId());
            response.put("rib", compte.getRib());
            response.put("statut", compte.getStatut());
            response.put("solde", compte.getSolde());
            
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
            
        } catch (RuntimeException e) {
            log.error("Erreur lors de la création du compte: {}", e.getMessage());
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorResponse);
            
        } catch (Exception e) {
            log.error("Erreur interne lors de la création du compte", e);
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("message", "Erreur interne du serveur");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    /**
     * Récupérer tous les comptes bancaires
     */
    @GetMapping("/comptes")
    public ResponseEntity<List<CompteBancaire>> getAllComptes() {
        log.info("Récupération de tous les comptes bancaires");
        List<CompteBancaire> comptes = compteService.getAllComptes();
        return ResponseEntity.ok(comptes);
    }

    /**
     * Récupérer un compte par son ID
     */
    @GetMapping("/comptes/{id}")
    public ResponseEntity<?> getCompteById(@PathVariable Long id) {
        try {
            log.info("Récupération du compte avec ID: {}", id);
            CompteBancaire compte = compteService.getCompteById(id);
            return ResponseEntity.ok(compte);
        } catch (RuntimeException e) {
            log.error("Compte non trouvé: {}", e.getMessage());
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
        }
    }

    /**
     * Récupérer un compte par son RIB
     */
    @GetMapping("/comptes/search")
    public ResponseEntity<?> getCompteByRib(@RequestParam String rib) {
        try {
            log.info("Recherche du compte avec RIB: {}", rib);
            CompteBancaire compte = compteService.getCompteByRib(rib);
            return ResponseEntity.ok(compte);
        } catch (RuntimeException e) {
            log.error("Compte non trouvé: {}", e.getMessage());
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
        }
    }

    /**
     * Récupérer tous les comptes d'un client par son login
     */
    @GetMapping("/comptes/client/login/{login}")
    public ResponseEntity<?> getComptesByClientLogin(@PathVariable String login) {
        try {
            log.info("Récupération des comptes du client login: {}", login);
            List<CompteBancaire> comptes = compteService.getComptesByClientLogin(login);
            return ResponseEntity.ok(comptes);
        } catch (RuntimeException e) {
            log.error("Erreur: {}", e.getMessage());
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
        }
    }

    /**
     * Récupérer tous les comptes d'un client par son ID
     */
    @GetMapping("/comptes/client/{clientId}")
    public ResponseEntity<?> getComptesByClientId(@PathVariable Long clientId) {
        try {
            log.info("Récupération des comptes du client ID: {}", clientId);
            List<CompteBancaire> comptes = compteService.getComptesByClientId(clientId);
            return ResponseEntity.ok(comptes);
        } catch (RuntimeException e) {
            log.error("Erreur: {}", e.getMessage());
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
        }
    }

    /**
     * Supprimer un compte bancaire
     */
    @DeleteMapping("/comptes/{id}")
    public ResponseEntity<?> deleteCompte(@PathVariable Long id) {
        try {
            log.info("Suppression du compte avec ID: {}", id);
            compteService.deleteCompte(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Compte supprimé avec succès");
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            log.error("Erreur lors de la suppression: {}", e.getMessage());
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
        }
    }
}