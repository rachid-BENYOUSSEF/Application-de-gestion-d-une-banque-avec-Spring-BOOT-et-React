package com.ebank.controllers;

import com.ebank.dto.LoginRequest;
import com.ebank.dto.AuthResponse;
import com.ebank.dto.ErrorResponse;
import com.ebank.entities.Role;
import com.ebank.entities.User;
import com.ebank.security.JwtUtil;
import com.ebank.services.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class AuthController {

    private final UserService userService;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        return userService.findByLogin(request.getLogin())
                .map(user -> {
                    boolean matches = passwordEncoder.matches(request.getPassword(), user.getPassword());
                    if (matches) {
                        String token = jwtUtil.generateToken(user.getLogin(), user.getRole().name());
                        return ResponseEntity.ok(new AuthResponse(token, user.getRole().name()));
                    } else {
                        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                                .body(new AuthResponse(null, null));
                    }
                })
                .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(new AuthResponse(null, null)));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {
        if (userService.existsByLogin(user.getLogin())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse("Ce login est déjà utilisé"));
        }

        // Si le rôle n’est pas précisé, on met CLIENT
        if (user.getRole() == null) {
            user.setRole(Role.CLIENT);
        }

        // Hachage du mot de passe
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        // Sauvegarde
        User savedUser = userService.saveUser(user);
        savedUser.setPassword(null); // Ne jamais renvoyer le mot de passe

        return ResponseEntity.status(HttpStatus.CREATED).body(savedUser);
    }
}
