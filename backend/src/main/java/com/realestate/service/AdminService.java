package com.realestate.service;

import com.realestate.repository.AdminRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class AdminService {
    private final AdminRepository adminRepository;

    public AdminService(AdminRepository adminRepository) {
        this.adminRepository = adminRepository;
    }

    public Map<String, Integer> getStats() {
        return adminRepository.getStats();
    }

    public List<Map<String, Object>> getUsers(String role) {
        return adminRepository.getUsers(role);
    }

    public void removeUser(String role, Integer id) {
        adminRepository.removeUser(role, id);
    }
}
