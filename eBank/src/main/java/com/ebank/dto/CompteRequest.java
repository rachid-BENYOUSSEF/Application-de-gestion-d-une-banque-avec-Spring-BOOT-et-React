package com.ebank.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class CompteRequest {
    private String login; // Login du client (au lieu de numeroIdentite)
    private String rib;   // RIB du compte (24 chiffres)
}