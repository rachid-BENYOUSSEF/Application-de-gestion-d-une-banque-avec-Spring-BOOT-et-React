package com.ebank.services;

import com.ebank.dto.DashboardResponse;
import com.ebank.entities.Client;
import com.ebank.entities.CompteBancaire;
import com.ebank.entities.Operation;
import com.ebank.repositories.CompteRepository;
import com.ebank.repositories.OperationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class DashboardService {

    private final CompteRepository compteRepository;
    private final OperationRepository operationRepository;
    private final ClientService clientService;

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    /**
     * Récupère le tableau de bord pour un client connecté
     * Affiche le compte le plus récemment mouvementé par défaut
     */
    public DashboardResponse getDashboardByLogin(String login) {
        log.info("Récupération du dashboard pour le login: {}", login);
        
        // Récupérer le client
        Client client = clientService.getClientByLogin(login);
        
        // Récupérer tous les comptes du client
        List<CompteBancaire> comptes = compteRepository.findByClient(client);
        
        if (comptes.isEmpty()) {
            throw new RuntimeException("Aucun compte bancaire trouvé pour ce client");
        }
        
        // Trouver le compte le plus récemment mouvementé
        CompteBancaire compteActif = findMostRecentAccount(comptes);
        
        return buildDashboardResponse(client, compteActif, comptes, 0, 10);
    }

    /**
     * Récupère le tableau de bord pour un compte spécifique
     */
    public DashboardResponse getDashboardByRib(String login, String rib, int page, int size) {
        log.info("Récupération du dashboard pour le RIB: {}, page: {}", rib, page);
        
        // Récupérer le client
        Client client = clientService.getClientByLogin(login);
        
        // Récupérer tous les comptes du client
        List<CompteBancaire> comptes = compteRepository.findByClient(client);
        
        if (comptes.isEmpty()) {
            throw new RuntimeException("Aucun compte bancaire trouvé pour ce client");
        }
        
        // Trouver le compte demandé
        CompteBancaire compteActif = comptes.stream()
                .filter(c -> c.getRib().equals(rib))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Compte non trouvé ou n'appartient pas au client"));
        
        return buildDashboardResponse(client, compteActif, comptes, page, size);
    }

    /**
     * Trouve le compte avec l'opération la plus récente
     */
    private CompteBancaire findMostRecentAccount(List<CompteBancaire> comptes) {
        // Pour chaque compte, récupérer la date de la dernière opération
        return comptes.stream()
                .max((c1, c2) -> {
                    List<Operation> ops1 = operationRepository.findTop10ByCompteOrderByDateOperationDesc(c1);
                    List<Operation> ops2 = operationRepository.findTop10ByCompteOrderByDateOperationDesc(c2);
                    
                    if (ops1.isEmpty()) return -1;
                    if (ops2.isEmpty()) return 1;
                    
                    return ops1.get(0).getDateOperation().compareTo(ops2.get(0).getDateOperation());
                })
                .orElse(comptes.get(0)); // Par défaut, le premier compte
    }

    /**
     * Construit la réponse du dashboard
     */
    private DashboardResponse buildDashboardResponse(Client client,
                                                     CompteBancaire compteActif, 
                                                     List<CompteBancaire> tousLesComptes,
                                                     int page, int size) {
        DashboardResponse response = new DashboardResponse();
        
        // Informations du compte actuel
        response.setCompteActuel(mapToCompteInfo(compteActif));
        
        // AJOUT : Informations du client
        if (client != null) {
            response.setClientPrenom(client.getPrenom());
            response.setClientNom(client.getNom());
            response.setClientEmail(client.getEmail());
        }
        
        // Liste de tous les comptes
        response.setTousLesComptes(
            tousLesComptes.stream()
                .map(this::mapToCompteInfo)
                .collect(Collectors.toList())
        );
        
        // Récupérer les opérations avec pagination
        Pageable pageable = PageRequest.of(page, size);
        Page<Operation> operationsPage = operationRepository.findByCompteOrderByDateOperationDesc(compteActif, pageable);
        
        // Mapper les opérations
        response.setDernieresOperations(
            operationsPage.getContent().stream()
                .map(this::mapToOperationInfo)
                .collect(Collectors.toList())
        );
        
        // Informations de pagination
        response.setPagination(new DashboardResponse.PaginationInfo(
            operationsPage.getNumber(),
            operationsPage.getTotalPages(),
            operationsPage.getTotalElements(),
            operationsPage.getSize()
        ));
        
        return response;
    }

    /**
     * Mappe un CompteBancaire vers CompteInfo
     */
    private DashboardResponse.CompteInfo mapToCompteInfo(CompteBancaire compte) {
        String statutString;
        
        // Conversion du statut enum en String
        if (compte.getStatut() != null) {
            // Essayez d'abord toString(), sinon name()
            statutString = compte.getStatut().toString();
        } else {
            statutString = "INCONNU";
        }
        
        return new DashboardResponse.CompteInfo(
            compte.getId(),
            compte.getRib(),
            compte.getSolde(),
            statutString  // Utilisez la conversion en String
        );
    }

    /**
     * Mappe une Operation vers OperationInfo
     */
    private DashboardResponse.OperationInfo mapToOperationInfo(Operation operation) {
        return new DashboardResponse.OperationInfo(
            operation.getId(),
            operation.getIntitule(),
            operation.getType().toString(),
            operation.getMontant(),
            operation.getDateOperation().format(DATE_FORMATTER),
            operation.getSoldeApres()
        );
    }
}