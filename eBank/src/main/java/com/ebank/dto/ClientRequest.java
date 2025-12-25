package com.ebank.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class ClientRequest {
    private String nom;
    private String prenom;
    private String numeroIdentite;
    private LocalDate dateNaissance;
    private String email;
    private String adresse;
}
