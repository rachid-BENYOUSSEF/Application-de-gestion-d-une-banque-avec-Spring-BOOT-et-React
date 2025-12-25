package com.ebank.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "operations")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Operation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String intitule; // Exemple: "Virement en votre faveur de Jean Dupont"

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeOperation type; // DEBIT ou CREDIT

    @Column(nullable = false)
    private BigDecimal montant;

    @Column(name = "date_operation", nullable = false)
    private LocalDateTime dateOperation;

    @ManyToOne
    @JoinColumn(name = "compte_id", nullable = false)
    @JsonIgnore
    private CompteBancaire compte;

    // Solde du compte après cette opération
    @Column(name = "solde_apres")
    private BigDecimal soldeApres;
}