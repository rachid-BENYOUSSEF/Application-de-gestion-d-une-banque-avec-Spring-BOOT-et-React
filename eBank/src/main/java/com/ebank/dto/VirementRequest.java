package com.ebank.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class VirementRequest {
    private String ribSource;        // RIB du compte émetteur
    private String ribDestination;   // RIB du compte bénéficiaire
    private BigDecimal montant;      // Montant du virement
    private String motif;            // Motif du virement
}