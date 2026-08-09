package com.realestate.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public class CreateRequestDto {
    @NotNull
    private Integer propertyId;
    @NotNull
    private Integer buyerId;
    @NotBlank @Pattern(regexp = "buy|rent")
    private String type;

    public Integer getPropertyId() { return propertyId; }
    public void setPropertyId(Integer propertyId) { this.propertyId = propertyId; }
    public Integer getBuyerId() { return buyerId; }
    public void setBuyerId(Integer buyerId) { this.buyerId = buyerId; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
}
