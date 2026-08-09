package com.realestate.model;

public class UserSession {
    private Integer id;
    private String name;
    private String email;
    private String role;
    private String token;
    // FIX: Added category field so buyer's buy/rent category is returned on login
    private String category;

    public UserSession() {}

    public UserSession(Integer id, String name, String email, String role, String token) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.role = role;
        this.token = token;
    }

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
}
