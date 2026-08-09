package com.realestate.repository;

import com.realestate.dto.RegisterRequest;
import com.realestate.model.UserSession;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public class AuthRepository {
    private final JdbcTemplate jdbcTemplate;

    public AuthRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public UserSession login(String email, String password, String role) {
        String table = resolveTable(role);
        String idCol = resolveIdColumn(role);
        String nameCol = resolveNameColumn(role);

        // FIX: For buyer, also select the category column so frontend can enforce buy/rent logic
        String extraCol = role.equals("buyer") ? ", category" : ", NULL AS category";
        String sql = "SELECT " + idCol + " AS id, " + nameCol + " AS name, email" + extraCol
                + " FROM " + table + " WHERE email = ? AND password = ?";

        List<UserSession> users = jdbcTemplate.query(sql, userRowMapper(role), email, password);
        if (users.isEmpty()) {
            throw new IllegalArgumentException("Invalid credentials");
        }
        UserSession session = users.get(0);
        session.setToken(UUID.randomUUID().toString());
        return session;
    }

    public void register(RegisterRequest request) {
        String role = request.getRole();
        switch (role) {
            case "owner" -> jdbcTemplate.update(
                    "INSERT INTO owner(owner_name, contact_no, email, password) VALUES (?, ?, ?, ?)",
                    request.getName(), request.getContactNo(), request.getEmail(), request.getPassword());
            case "buyer" -> jdbcTemplate.update(
                    "INSERT INTO buyer(buyer_name, contact_no, email, category, password) VALUES (?, ?, ?, ?, ?)",
                    request.getName(), request.getContactNo(), request.getEmail(), request.getCategory(), request.getPassword());
            case "agent" -> jdbcTemplate.update(
                    "INSERT INTO agent(agent_name, contact_no, email, password) VALUES (?, ?, ?, ?)",
                    request.getName(), request.getContactNo(), request.getEmail(), request.getPassword());
            case "admin" -> jdbcTemplate.update(
                    "INSERT INTO admin(admin_name, contact_no, email, password) VALUES (?, ?, ?, ?)",
                    request.getName(), request.getContactNo(), request.getEmail(), request.getPassword());
            default -> throw new IllegalArgumentException("Unsupported role");
        }
    }

    private RowMapper<UserSession> userRowMapper(String role) {
        return (rs, rowNum) -> {
            UserSession session = new UserSession(
                rs.getInt("id"),
                rs.getString("name"),
                rs.getString("email"),
                role,
                null
            );
            // FIX: Set category for buyers
            String cat = rs.getString("category");
            if (cat != null) session.setCategory(cat);
            return session;
        };
    }

    private String resolveTable(String role) {
        return switch (role) {
            case "admin" -> "admin";
            case "owner" -> "owner";
            case "buyer" -> "buyer";
            case "agent" -> "agent";
            default -> throw new IllegalArgumentException("Invalid role");
        };
    }

    private String resolveIdColumn(String role) {
        return switch (role) {
            case "admin" -> "admin_id";
            case "owner" -> "owner_id";
            case "buyer" -> "buyer_id";
            case "agent" -> "agent_id";
            default -> throw new IllegalArgumentException("Invalid role");
        };
    }

    private String resolveNameColumn(String role) {
        return switch (role) {
            case "admin" -> "admin_name";
            case "owner" -> "owner_name";
            case "buyer" -> "buyer_name";
            case "agent" -> "agent_name";
            default -> throw new IllegalArgumentException("Invalid role");
        };
    }
}
