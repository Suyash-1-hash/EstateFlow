package com.realestate.repository;

import com.realestate.model.RequestView;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.CallableStatement;
import java.sql.Connection;
import java.util.List;

@Repository
public class RequestRepository {
    private final JdbcTemplate jdbcTemplate;

    public RequestRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public void createRequest(Integer propertyId, Integer buyerId, String type) {
        jdbcTemplate.execute((Connection con) -> {
            try (CallableStatement cs = con.prepareCall("{CALL create_property_request(?, ?, ?)}")) {
                cs.setInt(1, propertyId);
                cs.setInt(2, buyerId);
                cs.setString(3, type);
                cs.execute();
                return null;
            }
        });
    }

    public List<RequestView> getAgentRequests(Integer agentId) {
        String sql = """
                SELECT pr.request_id, pr.property_id, pr.buyer_id, pr.agent_id, pr.request_type, pr.status, pr.request_date,
                       b.buyer_name, b.email AS buyer_email,
                       pd.address, pd.city,
                       pfr.rental_id
                FROM property_requests pr
                JOIN buyer b ON b.buyer_id = pr.buyer_id
                JOIN property_details pd ON pd.property_id = pr.property_id
                LEFT JOIN property_for_rent pfr ON pfr.property_id = pr.property_id AND pfr.end_date IS NULL
                WHERE pr.agent_id = ?
                ORDER BY pr.request_date DESC, pr.request_id DESC
                """;
        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            RequestView view = new RequestView();
            view.setRequestId(rs.getInt("request_id"));
            view.setPropertyId(rs.getInt("property_id"));
            view.setBuyerId(rs.getInt("buyer_id"));
            view.setAgentId(rs.getInt("agent_id"));
            view.setBuyerName(rs.getString("buyer_name"));
            view.setBuyerEmail(rs.getString("buyer_email"));
            view.setRequestType(rs.getString("request_type"));
            view.setStatus(rs.getString("status"));
            view.setRequestDate(rs.getDate("request_date").toLocalDate());
            view.setPropertyAddress(rs.getString("address"));
            view.setPropertyCity(rs.getString("city"));
            int rentalId = rs.getInt("rental_id");
            view.setRentalId(rs.wasNull() ? null : rentalId);
            return view;
        }, agentId);
    }

    public void processRequest(Integer requestId, String status) {
        jdbcTemplate.execute((Connection con) -> {
            try (CallableStatement cs = con.prepareCall("{CALL process_property_request(?, ?)}")) {
                cs.setInt(1, requestId);
                cs.setString(2, status);
                cs.execute();
                return null;
            }
        });
    }
}
