package com.example.bookstore.dto;

public class AuthResponse {
    private String token;
    private String role;

    public AuthResponse() {
    }

    public AuthResponse(String token, String role) {
        this.token = token;
        this.role = role;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String t) {
        this.token = t;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String r) {
        this.role = r;
    }
}
