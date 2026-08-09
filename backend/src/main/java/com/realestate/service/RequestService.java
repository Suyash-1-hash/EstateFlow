package com.realestate.service;

import com.realestate.dto.CreateRequestDto;
import com.realestate.model.RequestView;
import com.realestate.repository.RequestRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RequestService {
    private final RequestRepository requestRepository;

    public RequestService(RequestRepository requestRepository) {
        this.requestRepository = requestRepository;
    }

    public void createRequest(CreateRequestDto request) {
        requestRepository.createRequest(request.getPropertyId(), request.getBuyerId(), request.getType());
    }

    public List<RequestView> getAgentRequests(Integer agentId) {
        return requestRepository.getAgentRequests(agentId);
    }

    public void updateStatus(Integer requestId, String status) {
        requestRepository.processRequest(requestId, status);
    }
}
