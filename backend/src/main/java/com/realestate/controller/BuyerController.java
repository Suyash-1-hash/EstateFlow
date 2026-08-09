package com.realestate.controller;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/buyer")
@CrossOrigin(origins = "*")
public class BuyerController {

    // Uses Spring's JdbcTemplate — reads DB url/user/password from application.properties automatically.
    // Previous version used raw DriverManager with hardcoded wrong DB name ("project" instead of
    // "DBMS_Project") and placeholder password ("YOUR_PASSWORD") — both caused silent connection
    // failures so these endpoints always returned empty lists.
    private final JdbcTemplate jdbcTemplate;

    public BuyerController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // MY REQUESTS — all requests submitted by this buyer
    @GetMapping("/my-requests/{buyerId}")
    public List<Map<String, Object>> getBuyerRequests(@PathVariable int buyerId) {
        String query =
            "SELECT pr.request_id, pr.status, pr.request_type, " +
            "pd.address, pd.city, a.agent_name " +
            "FROM property_requests pr " +
            "JOIN property_details pd ON pr.property_id = pd.property_id " +
            "JOIN agent a ON pr.agent_id = a.agent_id " +
            "WHERE pr.buyer_id = ? " +
            "ORDER BY pr.request_date DESC, pr.request_id DESC";

        return jdbcTemplate.query(query, (rs, rowNum) -> {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("requestId", rs.getInt("request_id"));
            row.put("status",    rs.getString("status"));
            row.put("type",      rs.getString("request_type"));
            row.put("address",   rs.getString("address"));
            row.put("city",      rs.getString("city"));
            row.put("agent",     rs.getString("agent_name"));
            return row;
        }, buyerId);
    }

    // MY PROPERTIES — properties owned/rented by this buyer after approval
    @GetMapping("/my-properties/{buyerId}")
    public List<Map<String, Object>> getBuyerProperties(@PathVariable int buyerId) {
        List<Map<String, Object>> list = new ArrayList<>();

        // Bought properties
        String saleQuery =
            "SELECT pd.property_id, pd.address, pd.city, pfs.sale_price " +
            "FROM property_for_sale pfs " +
            "JOIN property_details pd ON pfs.property_id = pd.property_id " +
            "WHERE pfs.buyer_id = ?";

        list.addAll(jdbcTemplate.query(saleQuery, (rs, rowNum) -> {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("propertyId", rs.getInt("property_id"));
            row.put("address",    rs.getString("address"));
            row.put("city",       rs.getString("city"));
            row.put("type",       "sale");
            row.put("price",      rs.getDouble("sale_price"));
            return row;
        }, buyerId));

        // Currently rented properties
        String rentQuery =
            "SELECT pd.property_id, pd.address, pd.city, pfr.rental_price " +
            "FROM property_for_rent pfr " +
            "JOIN property_details pd ON pfr.property_id = pd.property_id " +
            "WHERE pfr.buyer_id = ? AND pfr.end_date IS NULL";

        list.addAll(jdbcTemplate.query(rentQuery, (rs, rowNum) -> {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("propertyId", rs.getInt("property_id"));
            row.put("address",    rs.getString("address"));
            row.put("city",       rs.getString("city"));
            row.put("type",       "rent");
            row.put("price",      rs.getDouble("rental_price"));
            return row;
        }, buyerId));

        return list;
    }
}
