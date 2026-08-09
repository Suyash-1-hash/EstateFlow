package com.realestate.controller;

import com.realestate.dto.CreateRequestDto;
import com.realestate.dto.UpdateRequestStatusDto;
import com.realestate.model.RequestView;
import com.realestate.service.RequestService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
public class RequestController {
    private final RequestService requestService;

    public RequestController(RequestService requestService) {
        this.requestService = requestService;
    }

    @PostMapping("/requests")
    public ResponseEntity<Map<String, String>> createRequest(@Valid @RequestBody CreateRequestDto request) {
        requestService.createRequest(request);
        return ResponseEntity.ok(Map.of("message", "Request sent successfully"));
    }

    @GetMapping("/agent/{agentId}/requests")
    public ResponseEntity<List<RequestView>> getAgentRequests(@PathVariable Integer agentId) {
        return ResponseEntity.ok(requestService.getAgentRequests(agentId));
    }

    @PutMapping("/requests/{requestId}")
    public ResponseEntity<Map<String, String>> updateStatus(@PathVariable Integer requestId,
                                                            @Valid @RequestBody UpdateRequestStatusDto request) {
        requestService.updateStatus(requestId, request.getStatus());
        return ResponseEntity.ok(Map.of("message", "Request updated successfully"));
    }
}
