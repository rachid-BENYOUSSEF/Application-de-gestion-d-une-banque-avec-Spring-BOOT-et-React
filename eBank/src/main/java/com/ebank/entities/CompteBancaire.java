package com.ebank.entities;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import com.ebank.entities.StatutCompte;

@Entity
@Table(name = "comptes_bancaires")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CompteBancaire {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false, length = 24)
    // RG_9 : RIB valide (24 chiffres)
    private String rib;

    @ManyToOne
    @JoinColumn(name = "client_id", nullable = false)
    // RG_8 : Client doit exister
    private Client client;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    // RG_10 : Créé avec statut "Ouvert"
    private StatutCompte statut = StatutCompte.OUVERT;

    @Column(nullable = false)
    private BigDecimal solde = BigDecimal.ZERO;

    @Column(name = "date_creation", nullable = false)
    private LocalDateTime dateCreation = LocalDateTime.now();
}
