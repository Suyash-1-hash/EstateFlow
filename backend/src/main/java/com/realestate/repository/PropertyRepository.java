package com.realestate.repository;

import com.realestate.dto.AddPropertyRequest;
import com.realestate.model.AgentOption;
import com.realestate.model.PropertyView;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.sql.CallableStatement;
import java.sql.Connection;
import java.sql.Types;
import java.util.List;

@Repository
public class PropertyRepository {
    private final JdbcTemplate jdbcTemplate;

    public PropertyRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<PropertyView> getAllProperties() {
        String sql = """
                SELECT pd.property_id, pd.address, pd.city, pd.no_of_bedrooms, pd.size, pd.owner_id,
                       COALESCE(pfs.sale_price, pfr.rental_price) AS price,
                       CASE WHEN pfs.property_id IS NOT NULL THEN 'sale' ELSE 'rent' END AS listing_type,
                       COALESCE(pfs.agent_id, pfr.agent_id) AS agent_id,
                       a.agent_name,
                       a.rating,
                       pfs.sale_id,
                       pfr.rental_id,
                       CASE 
                          WHEN pfs.property_id IS NOT NULL AND pfs.buyer_id IS NULL THEN 'available'
                          WHEN pfs.property_id IS NOT NULL AND pfs.buyer_id IS NOT NULL THEN 'sold'
                          WHEN pfr.property_id IS NOT NULL AND pfr.buyer_id IS NULL THEN 'available'
                          ELSE 'occupied'
                       END AS status
                FROM property_details pd
                LEFT JOIN property_for_sale pfs ON pd.property_id = pfs.property_id
                LEFT JOIN property_for_rent pfr ON pd.property_id = pfr.property_id AND pfr.end_date IS NULL
                JOIN agent a ON a.agent_id = COALESCE(pfs.agent_id, pfr.agent_id)
                ORDER BY pd.property_id DESC
                """;
        return jdbcTemplate.query(sql, propertyMapper());
    }

    public List<PropertyView> getPropertiesByOwner(Integer ownerId) {
        return jdbcTemplate.query(getBaseQuery() + " WHERE pd.owner_id = ? ORDER BY pd.property_id DESC", propertyMapper(), ownerId);
    }

    private String getBaseQuery() {
        return """
                SELECT pd.property_id, pd.address, pd.city, pd.no_of_bedrooms, pd.size, pd.owner_id,
                       COALESCE(pfs.sale_price, pfr.rental_price) AS price,
                       CASE WHEN pfs.property_id IS NOT NULL THEN 'sale' ELSE 'rent' END AS listing_type,
                       COALESCE(pfs.agent_id, pfr.agent_id) AS agent_id,
                       a.agent_name,
                       a.rating,
                       pfs.sale_id,
                       pfr.rental_id,
                       CASE 
                          WHEN pfs.property_id IS NOT NULL AND pfs.buyer_id IS NULL THEN 'available'
                          WHEN pfs.property_id IS NOT NULL AND pfs.buyer_id IS NOT NULL THEN 'sold'
                          WHEN pfr.property_id IS NOT NULL AND pfr.buyer_id IS NULL THEN 'available'
                          ELSE 'occupied'
                       END AS status
                FROM property_details pd
                LEFT JOIN property_for_sale pfs ON pd.property_id = pfs.property_id
                LEFT JOIN property_for_rent pfr ON pd.property_id = pfr.property_id AND pfr.end_date IS NULL
                JOIN agent a ON a.agent_id = COALESCE(pfs.agent_id, pfr.agent_id)
                """;
    }

    public List<AgentOption> getAgents() {
        String sql = "SELECT agent_id, agent_name, email, contact_no, rating FROM agent ORDER BY rating DESC, agent_id ASC";
        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            AgentOption agent = new AgentOption();
            agent.setAgentId(rs.getInt("agent_id"));
            agent.setAgentName(rs.getString("agent_name"));
            agent.setEmail(rs.getString("email"));
            agent.setContactNo(rs.getString("contact_no"));
            agent.setRating(rs.getBigDecimal("rating"));
            return agent;
        });
    }

    public void addProperty(AddPropertyRequest request) {
        jdbcTemplate.execute((Connection con) -> {
            try (CallableStatement cs = con.prepareCall("{CALL add_property(?, ?, CURDATE(), ?, ?, ?, ?, ?, ?, ?)}")) {
                cs.setString(1, request.getAddress());
                cs.setString(2, request.getCity());
                cs.setInt(3, request.getYearOfConstruction());
                cs.setInt(4, request.getBedrooms());
                cs.setBigDecimal(5, request.getSize());
                cs.setInt(6, request.getOwnerId());
                cs.setString(7, request.getType());
                cs.setBigDecimal(8, request.getPrice());
                cs.setInt(9, request.getAgentId());
                cs.execute();
                return null;
            }
        });
    }

    private RowMapper<PropertyView> propertyMapper() {
        return (rs, rowNum) -> {
            PropertyView p = new PropertyView();
            p.setPropertyId(rs.getInt("property_id"));
            p.setAddress(rs.getString("address"));
            p.setCity(rs.getString("city"));
            p.setBedrooms(rs.getInt("no_of_bedrooms"));
            p.setSize(rs.getBigDecimal("size"));
            p.setOwnerId(rs.getInt("owner_id"));
            p.setPrice(rs.getBigDecimal("price"));
            p.setListingType(rs.getString("listing_type"));
            p.setAgentId(rs.getInt("agent_id"));
            p.setAgentName(rs.getString("agent_name"));
            p.setAgentRating(rs.getBigDecimal("rating"));
            int saleId = rs.getInt("sale_id");
            p.setSaleId(rs.wasNull() ? null : saleId);
            int rentalId = rs.getInt("rental_id");
            p.setRentalId(rs.wasNull() ? null : rentalId);
            p.setStatus(rs.getString("status"));
            return p;
        };
    }
}
