package com.realestate.dbadmin;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;

/**
 * Runs ad-hoc SQL against the SAME datasource used by the rest of the
 * Real Estate application (see application.properties). This is what
 * powers the "Open Database Admin" screen in the Admin dashboard.
 */
@Service
public class DbAdminQueryService {

    private final JdbcTemplate jdbcTemplate;

    @Value("${dbadmin.block-dangerous-queries:true}")
    private boolean blockDangerousQueries;

    private static final List<String> DANGEROUS_KEYWORDS = List.of(
        "DROP", "TRUNCATE", "ALTER", "RENAME", "CREATE"
    );

    public DbAdminQueryService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public QueryResult execute(String sql) {
        if (sql == null || sql.isBlank()) {
            return QueryResult.ofError("SQL query cannot be empty.");
        }

        sql = sql.trim();

        if (blockDangerousQueries && isDangerous(sql)) {
            return QueryResult.ofError(
                "Blocked: Query contains a dangerous keyword (DROP, TRUNCATE, ALTER, RENAME). " +
                "Set dbadmin.block-dangerous-queries=false in application.properties to allow."
            );
        }

        long start = System.currentTimeMillis();

        try {
            String upperSql = sql.toUpperCase();

            if (upperSql.startsWith("SELECT") || upperSql.startsWith("WITH") || upperSql.startsWith("SHOW")
                    || upperSql.startsWith("DESC") || upperSql.startsWith("EXPLAIN")) {
                List<Map<String, Object>> rows = jdbcTemplate.queryForList(sql);
                long ms = System.currentTimeMillis() - start;

                List<String> columns = rows.isEmpty()
                    ? Collections.emptyList()
                    : new ArrayList<>(rows.get(0).keySet());

                return QueryResult.ofSelect(columns, rows, ms);
            } else if (upperSql.startsWith("CALL")) {
                jdbcTemplate.execute(sql);
                long ms = System.currentTimeMillis() - start;
                return QueryResult.ofUpdate(0, ms);
            } else {
                int affected = jdbcTemplate.update(sql);
                long ms = System.currentTimeMillis() - start;
                return QueryResult.ofUpdate(affected, ms);
            }

        } catch (org.springframework.dao.DataAccessException e) {
            Throwable root = e.getRootCause();

            if (root instanceof java.sql.SQLException sqlEx) {
                String detail = String.format(
                    "Error Code : %d%nSQL State  : %s%nMessage    : %s",
                    sqlEx.getErrorCode(),
                    sqlEx.getSQLState(),
                    sqlEx.getMessage()
                );
                return QueryResult.ofError(detail);
            }
            return QueryResult.ofError(e.getMessage());

        } catch (Exception e) {
            return QueryResult.ofError("Unexpected error: " + e.getMessage());
        }
    }

    private boolean isDangerous(String sql) {
        String upper = sql.toUpperCase();
        return DANGEROUS_KEYWORDS.stream().anyMatch(keyword ->
            upper.matches("(?s).*\\b" + keyword + "\\b.*")
        );
    }
}
