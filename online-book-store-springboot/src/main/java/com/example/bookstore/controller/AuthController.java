package com.example.bookstore.controller;

import com.example.bookstore.dto.AuthRequest;
import com.example.bookstore.dto.AuthResponse;
import com.example.bookstore.model.User;
import com.example.bookstore.security.JwtUtil;
import com.example.bookstore.service.UserService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/auth")
public class AuthController {
    private final UserService userService;
    private final JwtUtil jwtUtil;
    private final PasswordEncoder passwordEncoder;
    @Value("${app.admin.email}")
    private String adminEmail;
    @Value("${app.admin.password}")
    private String adminPassword;

    public AuthController(UserService userService, JwtUtil jwtUtil, PasswordEncoder passwordEncoder) {
        this.userService = userService;
        this.jwtUtil = jwtUtil;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody AuthRequest request) {
        if (request.getEmail().equalsIgnoreCase(adminEmail))
            return ResponseEntity.badRequest().body("Admin email reserved");
        if (userService.findByEmail(request.getEmail()).isPresent())
            return ResponseEntity.badRequest().body("Email exists");
        User user = userService.register(request.getEmail(), request.getPassword());
        String token = jwtUtil.generateToken(user.getEmail());
        return ResponseEntity.ok(new AuthResponse(token, "USER"));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthRequest request) {
        if (request.getEmail().equalsIgnoreCase(adminEmail) && request.getPassword().equals(adminPassword)) {
            String token = jwtUtil.generateToken(adminEmail);
            return ResponseEntity.ok(new AuthResponse(token, "ADMIN"));
        }
        Optional<User> userOpt = userService.findByEmail(request.getEmail());
        if (userOpt.isEmpty()) return ResponseEntity.status(401).body("Invalid credentials");
        User user = userOpt.get();
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword()))
            return ResponseEntity.status(401).body("Invalid credentials");
        String token = jwtUtil.generateToken(user.getEmail());
        return ResponseEntity.ok(new AuthResponse(token, "USER"));
    }
}
