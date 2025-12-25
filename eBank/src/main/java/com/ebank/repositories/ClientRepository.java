package com.ebank.repositories;

import com.ebank.entities.Client;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ClientRepository extends JpaRepository<Client, Long> {
    
    Optional<Client> findByNumeroIdentite(String numeroIdentite);
    
    boolean existsByNumeroIdentite(String numeroIdentite);
    
    boolean existsByEmail(String email);
    
    Optional<Client> findByEmail(String email);
}