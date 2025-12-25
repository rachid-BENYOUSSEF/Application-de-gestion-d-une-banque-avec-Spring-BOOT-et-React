package com.ebank.dto;

import lombok.Data;

@Data
public class CredentialRequest {
    private String email;
    private String login;
    private String password;
}
