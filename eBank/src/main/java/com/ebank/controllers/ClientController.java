package com.ebank.controllers;

import com.ebank.dto.ChangePasswordRequest;
import com.ebank.dto.DashboardResponse;
import com.ebank.dto.VirementRequest;
import com.ebank.services.DashboardService;
import com.ebank.services.UserService;
import com.ebank.services.VirementService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/client")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "http://localhost:3000")
@PreAuthorize("hasAuthority('CLIENT')")
public class ClientController {

    private final DashboardService dashboardService;
    private final VirementService virementService;
    private final UserService userService;

    /**
     * Récupère le tableau de bord du client
     * Par défaut, affiche le compte le plus récemment mouvementé
     */
    @GetMapping("/dashboard")
    public ResponseEntity<?> getDashboard(Authentication authentication) {
        try {
            String login = authentication.getName();
            log.info("Récupération du dashboard pour: {}", login);
            
            DashboardResponse dashboard = dashboardService.getDashboardByLogin(login);
            return ResponseEntity.ok(dashboard);
            
        } catch (RuntimeException e) {
            log.error("Erreur lors de la récupération du dashboard: {}", e.getMessage());
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    /**
     * Récupère le tableau de bord pour un compte spécifique avec pagination
     */
    @GetMapping("/dashboard/{rib}")
    public ResponseEntity<?> getDashboardByRib(
            Authentication authentication,
            @PathVariable String rib,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            String login = authentication.getName();
            log.info("Récupération du dashboard pour RIB: {}, page: {}", rib, page);
            
            DashboardResponse dashboard = dashboardService.getDashboardByRib(login, rib, page, size);
            return ResponseEntity.ok(dashboard);
            
        } catch (RuntimeException e) {
            log.error("Erreur lors de la récupération du dashboard: {}", e.getMessage());
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    /**
     * Effectue un virement bancaire
     * RG_11, RG_12, RG_13, RG_14, RG_15
     */
    @PostMapping("/virement")
    public ResponseEntity<?> effectuerVirement(
            Authentication authentication,
            @Valid @RequestBody VirementRequest request) {
        try {
            String login = authentication.getName();
            log.info("Demande de virement de {} vers {}, montant: {}", 
                    request.getRibSource(), request.getRibDestination(), request.getMontant());
            
            virementService.effectuerVirement(request, login);
            
            Map<String, String> response = new HashMap<>();
            response.put("message", "Virement effectué avec succès");
            return ResponseEntity.ok(response);
            
        } catch (RuntimeException e) {
            log.error("Erreur lors du virement: {}", e.getMessage());
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    /**
     * Change le mot de passe de l'utilisateur connecté
     */
    @PostMapping("/change-password")
    public ResponseEntity<?> changePassword(
            Authentication authentication,
            @Valid @RequestBody ChangePasswordRequest request) {
        try {
            String login = authentication.getName();
            log.info("Demande de changement de mot de passe pour: {}", login);
            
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