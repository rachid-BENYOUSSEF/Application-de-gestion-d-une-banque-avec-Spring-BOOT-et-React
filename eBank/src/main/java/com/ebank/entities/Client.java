package com.ebank.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Entity
@Table(name = "clients")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Client {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String nom;

    @Column(nullable = false, length = 100)
    private String prenom;

    @Column(name = "numero_identite", unique = true, nullable = false, length = 50)
    private String numeroIdentite;

    @Column(name = "date_naissance", nullable = false)
    private LocalDate dateNaissance;

    @Column(unique = true, nullable = false, length = 150)
    private String email;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String adresse;

    // Relation ONE-TO-ONE avec User
    // Un Client est forcément lié à un User avec role = CLIENT
    @OneToOne
    @JoinColumn(name = "user_id", unique = true, nullable = false)
    @JsonIgnore
    private User user;
    
    // Note: La relation avec Compte sera ajoutée plus tard si nécessaire
}