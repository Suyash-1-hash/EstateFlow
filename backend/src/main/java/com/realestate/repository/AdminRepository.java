package com.realestate.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Repository
public class AdminRepository {
    private final JdbcTemplate jdbcTemplate;

    public AdminRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public Map<String, Integer> getStats() {
        Map<String, Integer> stats = new HashMap<>();
        stats.put("properties", jdbcTemplate.queryForObject("SELECT COUNT(*) FROM property_details", Integer.class));
        stats.put("agents", jdbcTemplate.queryForObject("SELECT COUNT(*) FROM agent", Integer.class));
        stats.put("buyers", jdbcTemplate.queryForObject("SELECT COUNT(*) FROM buyer", Integer.class));
        stats.put("owners", jdbcTemplate.queryForObject("SELECT COUNT(*) FROM owner", Integer.class));
        return stats;
    }

    public List<Map<String, Object>> getUsers(String role) {
        String sql = switch (role) {
            case "agent" -> "SELECT agent_id AS id, agent_name AS name, email, contact_no AS contactNo FROM agent ORDER BY agent_id DESC";
            case "buyer" -> "SELECT buyer_id AS id, buyer_name AS name, email, contact_no AS contactNo FROM buyer ORDER BY buyer_id DESC";
            case "owner" -> "SELECT owner_id AS id, owner_name AS name, email, contact_no AS contactNo FROM owner ORDER BY owner_id DESC";
            default -> throw new IllegalArgumentException("Invalid role for listing users");
        };
        return jdbcTemplate.queryForList(sql);
    }

    public void removeUser(String role, Integer id) {
        String sql = switch (role) {
            case "agent" -> "DELETE FROM agent WHERE agent_id = ?";
            case "buyer" -> "DELETE FROM buyer WHERE buyer_id = ?";
            case "owner" -> "DELETE FROM owner WHERE owner_id = ?";
            default -> throw new IllegalArgumentException("Invalid role for delete");
        };
        jdbcTemplate.update(sql, id);
    }
}
