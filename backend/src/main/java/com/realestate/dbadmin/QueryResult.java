package com.realestate.dbadmin;

import java.util.List;
import java.util.Map;

public class QueryResult {
    private boolean success;
    private String message;
    private List<String> columns;
    private List<Map<String, Object>> rows;
    private int rowsAffected;
    private long executionTimeMs;

    public QueryResult() {}

    public static QueryResult ofSelect(List<String> columns, List<Map<String, Object>> rows, long ms) {
        QueryResult r = new QueryResult();
        r.success = true;
        r.columns = columns;
        r.rows = rows;
        r.executionTimeMs = ms;
        r.message = rows.size() + " row(s) returned";
        return r;
    }

    public static QueryResult ofUpdate(int rowsAffected, long ms) {
        QueryResult r = new QueryResult();
        r.success = true;
        r.rowsAffected = rowsAffected;
        r.executionTimeMs = ms;
        r.message = rowsAffected + " row(s) affected";
        return r;
    }

    public static QueryResult ofError(String message) {
        QueryResult r = new QueryResult();
        r.success = false;
        r.message = message;
        return r;
    }

    public boolean isSuccess() { return success; }
    public String getMessage() { return message; }
    public List<String> getColumns() { return columns; }
    public List<Map<String, Object>> getRows() { return rows; }
    public int getRowsAffected() { return rowsAffected; }
    public long getExecutionTimeMs() { return executionTimeMs; }
}
