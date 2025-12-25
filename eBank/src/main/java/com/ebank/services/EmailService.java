package com.ebank.services;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${ebank.mail.from}")
    private String fromEmail;

    @Async
    public void sendCredentialsEmail(String to, String login, String password) {
        try {
            log.info("📧 Début de l’envoi de l’email à {}", to);

            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(to);
            message.setSubject("Bienvenue sur eBank - Vos identifiants");
            message.setText(buildEmailContent(login, password));

            mailSender.send(message);

            log.info("✅ Email envoyé avec succès à {}", to);

        } catch (Exception e) {
            log.error("❌ Erreur lors de l’envoi de l’email à {} : {}", to, e.getMessage());
            log.error("Stack trace : ", e);
        }
    }

    private String buildEmailContent(String login, String password) {
        return String.format(
                "Bonjour,\n\n" +
                "Bienvenue sur eBank !\n\n" +
                "Votre compte a été créé avec succès. Voici vos identifiants :\n\n" +
                "Login : %s\n" +
                "Mot de passe : %s\n\n" +
                "Veuillez changer votre mot de passe lors de votre première connexion.\n\n" +
                "Cordialement,\n" +
                "L'équipe eBank",
                login, password
        );
    }

    public void sendTestEmail(String to) {
        try {
            log.info("📧 Envoi d’un email de test à {}", to);

            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(to);
            message.setSubject("Test eBank - Vérification Email");
            message.setText("Ceci est un email de test pour vérifier votre configuration SMTP.");

            mailSender.send(message);

            log.info("✅ Email de test envoyé avec succès à {}", to);

        } catch (Exception e) {
            log.error("❌ Erreur lors de l’envoi de l’email de test : {}", e.getMessage());
            log.error("Stack trace : ", e);
        }
    }
}
