package com.realestate.service;

import com.realestate.dto.LoginRequest;
import com.realestate.dto.RegisterRequest;
import com.realestate.model.UserSession;
import com.realestate.repository.AuthRepository;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    private final AuthRepository authRepository;

    public AuthService(AuthRepository authRepository) {
        this.authRepository = authRepository;
    }

    public UserSession login(LoginRequest request) {
        return authRepository.login(request.getEmail(), request.getPassword(), request.getRole());
    }

    public void register(RegisterRequest request) {
        if ("buyer".equals(request.getRole()) && (request.getCategory() == null || request.getCategory().isBlank())) {
            throw new IllegalArgumentException("Buyer category is required: buy or rent");
        }
        authRepository.register(request);
    }
}
