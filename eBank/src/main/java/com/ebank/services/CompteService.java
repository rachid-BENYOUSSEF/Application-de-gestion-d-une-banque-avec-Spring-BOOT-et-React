package com.ebank.services;

import com.ebank.dto.CompteRequest;
import com.ebank.entities.Client;
import com.ebank.entities.CompteBancaire;
import com.ebank.entities.StatutCompte;
import com.ebank.repositories.CompteRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class CompteService {

    private final CompteRepository compteRepository;
    private final ClientService clientService;

    /**
     * RG_9 : Valide que le RIB est bien composé de 24 chiffres
     */
    private void validateRib(String rib) {
        if (rib == null || rib.isEmpty()) {
            throw new RuntimeException("Le RIB est obligatoire");
        }
        
        // Supprimer les espaces éventuels
        String ribCleaned = rib.replaceAll("\\s+", "");
        
        // Vérifier que le RIB contient exactement 24 chiffres
        if (!ribCleaned.matches("\\d{24}")) {
            throw new RuntimeException("Le RIB doit contenir exactement 24 chiffres");
        }
        
        // Vérifier l'unicité du RIB
        if (compteRepository.existsByRib(ribCleaned)) {
            throw new RuntimeException("Un compte avec ce RIB existe déjà");
        }
    }

    /**
     * Crée un nouveau compte bancaire
     * RG_8 : Le login doit exister et correspondre à un client
     * RG_9 : Le RIB doit être valide (24 chiffres)
     * RG_10 : Le compte est créé avec statut "OUVERT"
     */
    @Transactional
    public CompteBancaire createCompte(CompteRequest request) {
        log.info("Création d'un nouveau compte bancaire pour le client login: {}", request.getLogin());
        
        // RG_9 : Validation du RIB
        validateRib(request.getRib());
        
        // RG_8 : Vérification que le client existe par son login
        Client client = clientService.getClientByLogin(request.getLogin());
        
        // Supprimer les espaces du RIB
        String ribCleaned = request.getRib().replaceAll("\\s+", "");
        
        // RG_10 : Création du compte avec statut "OUVERT"
        CompteBancaire compte = new CompteBancaire();
        compte.setRib(ribCleaned);
        compte.setClient(client);
        compte.setStatut(StatutCompte.OUVERT);
        compte.setSolde(BigDecimal.ZERO);
        compte.setDateCreation(LocalDateTime.now());
        
        CompteBancaire savedCompte = compteRepository.save(compte);
        
        log.info("Compte bancaire créé avec succès - ID: {}, RIB: {}, Client: {} {}", 
                savedCompte.getId(), savedCompte.getRib(), client.getPrenom(), client.getNom());
        
        return savedCompte;
    }

    /**
     * Vérifie si un RIB existe déjà
     */
    public boolean existsByRib(String rib) {
        return compteRepository.existsByRib(rib);
    }

    /**
     * Récupère tous les comptes bancaires
     */
    public List<CompteBancaire> getAllComptes() {
        return compteRepository.findAll();
    }

    /**
     * Récupère un compte par son ID
     */
    public CompteBancaire getCompteById(Long id) {
        return compteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Compte non trouvé avec l'ID: " + id));
    }

    /**
     * Récupère un compte par son RIB
     */
    public CompteBancaire getCompteByRib(String rib) {
        return compteRepository.findByRib(rib)
                .orElseThrow(() -> new RuntimeException("Compte non trouvé avec le RIB: " + rib));
    }

    /**
     * Récupère tous les comptes d'un client par son login
     */
    public List<CompteBancaire> getComptesByClientLogin(String login) {
        Client client = clientService.getClientByLogin(login);
        return compteRepository.findByClient(client);
    }

    /**
     * Récupère tous les comptes d'un client par son ID
     */
    public List<CompteBancaire> getComptesByClientId(Long clientId) {
        Client client = clientService.getClientById(clientId);
        return compteRepository.findByClient(client);
    }

    /**
     * Supprime un compte bancaire
     */
    @Transactional
    public void deleteCompte(Long id) {
        CompteBancaire compte = getCompteById(id);
        compteRepository.delete(compte);
        log.info("Compte bancaire supprimé - ID: {}", id);
    }
}