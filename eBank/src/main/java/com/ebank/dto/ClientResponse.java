package com.ebank.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ClientResponse {
    private Long id;
    private String nom;
    private String prenom;
    private String login;
    private String message;
}
