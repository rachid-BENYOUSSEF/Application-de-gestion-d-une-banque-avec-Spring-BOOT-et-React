package com.ebank.repositories;

import com.ebank.entities.Client;
import com.ebank.entities.CompteBancaire;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CompteRepository extends JpaRepository<CompteBancaire, Long> {
    
    /**
     * Vérifie si un compte avec ce RIB existe déjà
     */
    boolean existsByRib(String rib);
    
    /**
     * Trouve un compte par son RIB
     */
    Optional<CompteBancaire> findByRib(String rib);
    
    /**
     * Trouve tous les comptes d'un client
     */
    List<CompteBancaire> findByClient(Client client);
    
    /**
     * Compte le nombre de comptes d'un client
     */
    long countByClient(Client client);
}