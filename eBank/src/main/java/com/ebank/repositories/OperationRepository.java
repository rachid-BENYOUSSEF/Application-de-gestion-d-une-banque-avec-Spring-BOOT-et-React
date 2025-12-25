package com.ebank.repositories;

import com.ebank.entities.CompteBancaire;
import com.ebank.entities.Operation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OperationRepository extends JpaRepository<Operation, Long> {
    
    /**
     * Récupère les opérations d'un compte avec pagination
     * Triées par date décroissante (les plus récentes en premier)
     */
    Page<Operation> findByCompteOrderByDateOperationDesc(CompteBancaire compte, Pageable pageable);
    
    /**
     * Récupère les 10 dernières opérations d'un compte
     */
    List<Operation> findTop10ByCompteOrderByDateOperationDesc(CompteBancaire compte);
    
    /**
     * Trouve le compte avec l'opération la plus récente parmi les comptes d'un client
     */
    @Query("SELECT o.compte FROM Operation o WHERE o.compte.client.id = :clientId " +
           "ORDER BY o.dateOperation DESC")
    List<CompteBancaire> findComptesWithRecentOperations(Long clientId);
}