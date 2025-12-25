package com.ebank.services;

import com.ebank.dto.VirementRequest;
import com.ebank.entities.*;
import com.ebank.repositories.CompteRepository;
import com.ebank.repositories.OperationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class VirementService {

    private final CompteRepository compteRepository;
    private final OperationRepository operationRepository;

    /**
     * Effectue un virement bancaire
     * RG_11 : Le compte ne doit pas être bloqué ou clôturé
     * RG_12 : Le solde doit être suffisant
     * RG_13 : Débiter le compte source
     * RG_14 : Créditer le compte destination
     * RG_15 : Tracer les deux opérations avec dates précises
     */
    @Transactional
    public void effectuerVirement(VirementRequest request, String loginClient) {
        log.info("Début du virement - De: {} vers: {}, Montant: {}", 
                request.getRibSource(), request.getRibDestination(), request.getMontant());

        // Validation du montant
        if (request.getMontant() == null || request.getMontant().compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Le montant doit être supérieur à zéro");
        }

        // Récupérer le compte source
        CompteBancaire compteSource = compteRepository.findByRib(request.getRibSource())
                .orElseThrow(() -> new RuntimeException("Compte source non trouvé"));

        // Vérifier que le compte appartient au client connecté
        if (!compteSource.getClient().getUser().getLogin().equals(loginClient)) {
            throw new RuntimeException("Ce compte ne vous appartient pas");
        }

        // RG_11 : Vérifier que le compte n'est pas bloqué ou clôturé
        if (compteSource.getStatut() == StatutCompte.BLOQUE) {
            throw new RuntimeException("Impossible d'effectuer un virement : compte bloqué");
        }
        if (compteSource.getStatut() != StatutCompte.OUVERT) {
            throw new RuntimeException("Impossible d'effectuer un virement : compte non actif");
        }

        // RG_12 : Vérifier que le solde est suffisant
        if (compteSource.getSolde().compareTo(request.getMontant()) < 0) {
            throw new RuntimeException("Solde insuffisant. Solde disponible : " + 
                    compteSource.getSolde() + " MAD");
        }

        // Récupérer le compte destination
        CompteBancaire compteDestination = compteRepository.findByRib(request.getRibDestination())
                .orElseThrow(() -> new RuntimeException("Compte destinataire non trouvé"));

        // Vérifier que le compte destinataire est actif
        if (compteDestination.getStatut() != StatutCompte.OUVERT) {
            throw new RuntimeException("Le compte destinataire n'est pas actif");
        }

        // Vérifier qu'on ne fait pas un virement vers le même compte
        if (compteSource.getId().equals(compteDestination.getId())) {
            throw new RuntimeException("Impossible d'effectuer un virement vers le même compte");
        }

        // Date et heure précises du virement (RG_15)
        LocalDateTime dateVirement = LocalDateTime.now();

        // RG_13 : Débiter le compte source
        BigDecimal nouveauSoldeSource = compteSource.getSolde().subtract(request.getMontant());
        compteSource.setSolde(nouveauSoldeSource);
        compteRepository.save(compteSource);

        // RG_14 : Créditer le compte destination
        BigDecimal nouveauSoldeDestination = compteDestination.getSolde().add(request.getMontant());
        compteDestination.setSolde(nouveauSoldeDestination);
        compteRepository.save(compteDestination);

        // RG_15 : Tracer l'opération DEBIT sur le compte source
        Operation operationDebit = new Operation();
        operationDebit.setCompte(compteSource);
        operationDebit.setType(TypeOperation.DEBIT);
        operationDebit.setMontant(request.getMontant());
        operationDebit.setDateOperation(dateVirement);
        operationDebit.setSoldeApres(nouveauSoldeSource);
        operationDebit.setIntitule("Virement vers " + 
                compteDestination.getClient().getPrenom() + " " + 
                compteDestination.getClient().getNom() + 
                (request.getMotif() != null && !request.getMotif().isEmpty() 
                    ? " - " + request.getMotif() 
                    : ""));
        operationRepository.save(operationDebit);

        // RG_15 : Tracer l'opération CREDIT sur le compte destination
        Operation operationCredit = new Operation();
        operationCredit.setCompte(compteDestination);
        operationCredit.setType(TypeOperation.CREDIT);
        operationCredit.setMontant(request.getMontant());
        operationCredit.setDateOperation(dateVirement);
        operationCredit.setSoldeApres(nouveauSoldeDestination);
        operationCredit.setIntitule("Virement en votre faveur de " + 
                compteSource.getClient().getPrenom() + " " + 
                compteSource.getClient().getNom() +
                (request.getMotif() != null && !request.getMotif().isEmpty() 
                    ? " - " + request.getMotif() 
                    : ""));
        operationRepository.save(operationCredit);

        log.info("Virement effectué avec succès - ID Débit: {}, ID Crédit: {}", 
                operationDebit.getId(), operationCredit.getId());
    }

    /**
     * Récupère les informations nécessaires pour le formulaire de virement
     */
    public VirementFormInfo getVirementFormInfo(String loginClient) {
        // Récupérer les comptes du client
        // Cette méthode sera implémentée pour retourner les comptes disponibles
        return new VirementFormInfo();
    }

    // Classes internes pour le formulaire (sans annotations Lombok sur classes internes)
    public static class VirementFormInfo {
        private java.util.List<CompteInfo> comptesDisponibles;

        public VirementFormInfo() {}

        public VirementFormInfo(java.util.List<CompteInfo> comptesDisponibles) {
            this.comptesDisponibles = comptesDisponibles;
        }

        public java.util.List<CompteInfo> getComptesDisponibles() {
            return comptesDisponibles;
        }

        public void setComptesDisponibles(java.util.List<CompteInfo> comptesDisponibles) {
            this.comptesDisponibles = comptesDisponibles;
        }

        public static class CompteInfo {
            private String rib;
            private BigDecimal solde;
            private StatutCompte statut;

            public CompteInfo() {}

            public CompteInfo(String rib, BigDecimal solde, StatutCompte statut) {
                this.rib = rib;
                this.solde = solde;
                this.statut = statut;
            }

            public String getRib() {
                return rib;
            }

            public void setRib(String rib) {
                this.rib = rib;
            }

            public BigDecimal getSolde() {
                return solde;
            }

            public void setSolde(BigDecimal solde) {
                this.solde = solde;
            }

            public StatutCompte getStatut() {
                return statut;
            }

            public void setStatut(StatutCompte statut) {
                this.statut = statut;
            }
        }
    }
}