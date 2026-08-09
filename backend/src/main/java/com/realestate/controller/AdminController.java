package com.realestate.controller;

import com.realestate.service.AdminService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/admin")
public class AdminController {
    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Integer>> getStats() {
        return ResponseEntity.ok(adminService.getStats());
    }

    @GetMapping("/users/{role}")
    public ResponseEntity<List<Map<String, Object>>> getUsers(@PathVariable String role) {
        return ResponseEntity.ok(adminService.getUsers(role));
    }

    @DeleteMapping("/users/{role}/{id}")
    public ResponseEntity<Map<String, String>> deleteUser(@PathVariable String role, @PathVariable Integer id) {
        adminService.removeUser(role, id);
        return ResponseEntity.ok(Map.of("message", "User removed successfully"));
    }
}
