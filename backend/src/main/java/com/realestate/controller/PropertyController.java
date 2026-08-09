package com.realestate.controller;

import com.realestate.dto.AddPropertyRequest;
import com.realestate.model.AgentOption;
import com.realestate.model.PropertyView;
import com.realestate.service.PropertyService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
public class PropertyController {
    private final PropertyService propertyService;

    public PropertyController(PropertyService propertyService) {
        this.propertyService = propertyService;
    }

    @GetMapping("/properties")
    public ResponseEntity<List<PropertyView>> getAllProperties() {
        return ResponseEntity.ok(propertyService.getAllProperties());
    }

    @GetMapping("/owner/{ownerId}/properties")
    public ResponseEntity<List<PropertyView>> getOwnerProperties(@PathVariable Integer ownerId) {
        return ResponseEntity.ok(propertyService.getPropertiesByOwner(ownerId));
    }

    @GetMapping("/agents")
    public ResponseEntity<List<AgentOption>> getAgents() {
        return ResponseEntity.ok(propertyService.getAgents());
    }

    @PostMapping("/owner/property")
    public ResponseEntity<Map<String, String>> addProperty(@Valid @RequestBody AddPropertyRequest request) {
        propertyService.addProperty(request);
        return ResponseEntity.ok(Map.of("message", "Property added successfully"));
    }
}
