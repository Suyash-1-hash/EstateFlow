package com.realestate.dbadmin;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Backs the "Database Admin" screen inside the Admin dashboard.
 * Mounted under the app's existing context-path (/api), so the final
 * routes are: POST /api/dbadmin/query and GET /api/dbadmin/ping.
 * It reuses the exact same datasource/connection pool as the rest of
 * the Real Estate backend — there is no separate server or DB involved.
 */
@RestController
@RequestMapping("/dbadmin")
public class DbAdminController {

    private final DbAdminQueryService queryService;

    public DbAdminController(DbAdminQueryService queryService) {
        this.queryService = queryService;
    }

    @PostMapping("/query")
    public ResponseEntity<QueryResult> runQuery(@RequestBody QueryRequest request) {
        QueryResult result = queryService.execute(request.getSql());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/ping")
    public ResponseEntity<Map<String, String>> ping() {
        return ResponseEntity.ok(Map.of("status", "ok", "message", "Database Admin is ready"));
    }
}
