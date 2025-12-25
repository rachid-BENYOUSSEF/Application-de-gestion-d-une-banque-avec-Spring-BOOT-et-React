package com.ebank.controllers;

import com.ebank.services.EmailService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/email")
@RequiredArgsConstructor
public class EmailController {

    private final EmailService emailService;

    @PostMapping("/send")
    public String sendCredentials(
            @RequestParam String to,
            @RequestParam String login,
            @RequestParam String password) {

        emailService.sendCredentialsEmail(to, login, password);
        return "Email envoyé à " + to;
    }

    @PostMapping("/test")
    public String sendTest(@RequestParam String to) {
        emailService.sendTestEmail(to);
        return "Email de test envoyé à " + to;
    }
}
