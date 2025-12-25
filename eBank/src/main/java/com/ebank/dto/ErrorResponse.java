// src/main/java/com/ebank/dto/ErrorResponse.java
package com.ebank.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ErrorResponse {
    private String message;
}