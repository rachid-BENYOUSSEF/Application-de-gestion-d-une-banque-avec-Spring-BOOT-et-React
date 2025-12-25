package com.ebank.services;

import com.ebank.dto.ClientRequest;
import com.ebank.entities.Client;
import com.ebank.entities.Role;
import com.ebank.entities.User;
import com.ebank.repositories.ClientRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class ClientService {

    private final ClientRepository clientRepository;
    private final UserService userService;
    private final PasswordEncoder passwordEncoder;

    /**
     * Crée un nouveau client avec génération automatique de login et mot de passe
     */
    @Transactional
    public Map<String, Object> createClientWithCredentials(ClientRequest request) {
        log.info("Création d'un nouveau client: {} {}", request.getPrenom(), request.getNom());
        
        // Validation de l'unicité du numéro d'identité
        if (clientRepository.existsByNumeroIdentite(request.getNumeroIdentite())) {
            throw new RuntimeException("Un client avec ce numéro d'identité existe déjà");
        }

        // Validation de l'unicité de l'email
        if (clientRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Un client avec cet email existe déjà");
        }

        // Génération du login et mot de passe
        String login = generateLogin(request.getNom(), request.getPrenom());
        String plainPassword = generateRandomPassword();
        
        log.info("Login généré: {}", login);
        
        // ÉTAPE 1 : Création de l'utilisateur (login, password, role, EMAIL)
        User user = new User();
        user.setLogin(login);
        user.setPassword(passwordEncoder.encode(plainPassword));
        user.setRole(Role.CLIENT);
        user.setEmail(request.getEmail());
        user.setDateNaissance(request.getDateNaissance());
        User savedUser = userService.saveUser(user);
        
        log.info("User créé avec ID: {}", savedUser.getId());
        
        // ÉTAPE 2 : Création du client avec toutes ses informations personnelles
        Client client = new Client();
        client.setNom(request.getNom());
        client.setPrenom(request.getPrenom());
        client.setNumeroIdentite(request.getNumeroIdentite());
        client.setDateNaissance(request.getDateNaissance());
        client.setEmail(request.getEmail());
        client.setAdresse(request.getAdresse());
        client.setUser(savedUser);
        Client savedClient = clientRepository.save(client);
        
        log.info("Client créé avec ID: {}", savedClient.getId());
        
        // Retour des informations
        Map<String, Object> result = new HashMap<>();
        result.put("client", savedClient);
        result.put("login", login);
        result.put("password", plainPassword);
        
        return result;
    }

    /**
     * Génère un login unique basé sur le nom et prénom
     */
    private String generateLogin(String nom, String prenom) {
        // Format: première lettre du prénom + nom (en minuscules, sans espaces)
        String base = (prenom.substring(0, 1) + nom)
                .toLowerCase()
                .replaceAll("\\s+", "")
                .replaceAll("[àáâãäå]", "a")
                .replaceAll("[èéêë]", "e")
                .replaceAll("[ìíîï]", "i")
                .replaceAll("[òóôõö]", "o")
                .replaceAll("[ùúûü]", "u")
                .replaceAll("[ç]", "c")
                .replaceAll("[^a-z0-9]", "");
        
        String login = base;
        int counter = 1;
        
        // Si le login existe déjà, ajouter un numéro
        while (userService.existsByLogin(login)) {
            login = base + counter++;
        }
        
        return login;
    }

    /**
     * Génère un mot de passe aléatoire de 8 caractères
     */
    private String generateRandomPassword() {
        return UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    /**
     * Récupère tous les clients
     */
    public List<Client> getAllClients() {
        return clientRepository.findAll();
    }

    /**
     * Récupère un client par son ID
     */
    public Client getClientById(Long id) {
        return clientRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Client non trouvé avec l'ID: " + id));
    }

    /**
     * Récupère un client par son numéro d'identité
     */
    public Client getClientByNumeroIdentite(String numeroIdentite) {
        return clientRepository.findByNumeroIdentite(numeroIdentite)
                .orElseThrow(() -> new RuntimeException("Client non trouvé avec le numéro d'identité: " + numeroIdentite));
    }

    /**
     * Récupère un client par le login de son user
     */
    public Client getClientByLogin(String login) {
        log.info("Recherche du client avec login: {}", login);
        
        // Trouver le user par son login
        User user = userService.findByLogin(login)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec le login: " + login));
        
        // Récupérer le client associé à cet utilisateur
        Client client = user.getClient();
        if (client == null) {
            throw new RuntimeException("Aucun client associé au login: " + login);
        }
        
        log.info("Client trouvé: {} {} (ID: {})", client.getPrenom(), client.getNom(), client.getId());
        
        return client;
    }

    /**
     * Met à jour les informations d'un client
     */
    @Transactional
    public Client updateClient(Long id, ClientRequest request) {
        Client client = getClientById(id);
        
        // Vérification de l'unicité du numéro d'identité (si modifié)
        if (!client.getNumeroIdentite().equals(request.getNumeroIdentite())) {
            if (clientRepository.existsByNumeroIdentite(request.getNumeroIdentite())) {
                throw new RuntimeException("Un client avec ce numéro d'identité existe déjà");
            }
            client.setNumeroIdentite(request.getNumeroIdentite());
        }
        
        // Vérification de l'unicité de l'email (si modifié)
        if (!client.getEmail().equals(request.getEmail())) {
            if (clientRepository.existsByEmail(request.getEmail())) {
                throw new RuntimeException("Un client avec cet email existe déjà");
            }
            client.setEmail(request.getEmail());
            
            // Mettre à jour l'email et date de naissance dans User aussi
            User user = client.getUser();
            if (user != null) {
                user.setEmail(request.getEmail());
                user.setDateNaissance(request.getDateNaissance());
                userService.saveUser(user);
            }
        }
        
        client.setNom(request.getNom());
        client.setPrenom(request.getPrenom());
        client.setDateNaissance(request.getDateNaissance());
        client.setAdresse(request.getAdresse());
        
        return clientRepository.save(client);
    }

    /**
     * Supprime un client
     */
    @Transactional
    public void deleteClient(Long id) {
        Client client = getClientById(id);
        clientRepository.delete(client);
    }
}