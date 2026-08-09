package com.realestate.service;

import com.realestate.dto.AddPropertyRequest;
import com.realestate.model.AgentOption;
import com.realestate.model.PropertyView;
import com.realestate.repository.PropertyRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PropertyService {
    private final PropertyRepository propertyRepository;

    public PropertyService(PropertyRepository propertyRepository) {
        this.propertyRepository = propertyRepository;
    }

    public List<PropertyView> getAllProperties() {
        return propertyRepository.getAllProperties();
    }

    public List<PropertyView> getPropertiesByOwner(Integer ownerId) {
        return propertyRepository.getPropertiesByOwner(ownerId);
    }

    public List<AgentOption> getAgents() {
        return propertyRepository.getAgents();
    }

    public void addProperty(AddPropertyRequest request) {
        propertyRepository.addProperty(request);
    }
}
