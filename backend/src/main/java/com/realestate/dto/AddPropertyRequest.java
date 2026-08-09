package com.realestate.dto;

import java.math.BigDecimal;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public class AddPropertyRequest {
    @NotBlank
    private String address;
    @NotBlank
    private String city;
    @NotNull @Min(1800)
    private Integer yearOfConstruction;
    @NotNull @Min(0)
    private Integer bedrooms;
    @NotNull @DecimalMin(value = "0.1")
    private BigDecimal size;
    @NotNull @DecimalMin(value = "1.0")
    private BigDecimal price;
    @NotNull
    private Integer ownerId;
    @NotNull
    private Integer agentId;
    @NotBlank @Pattern(regexp = "sale|rent")
    private String type;

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public Integer getYearOfConstruction() { return yearOfConstruction; }
    public void setYearOfConstruction(Integer yearOfConstruction) { this.yearOfConstruction = yearOfConstruction; }
    public Integer getBedrooms() { return bedrooms; }
    public void setBedrooms(Integer bedrooms) { this.bedrooms = bedrooms; }
    public BigDecimal getSize() { return size; }
    public void setSize(BigDecimal size) { this.size = size; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public Integer getOwnerId() { return ownerId; }
    public void setOwnerId(Integer ownerId) { this.ownerId = ownerId; }
    public Integer getAgentId() { return agentId; }
    public void setAgentId(Integer agentId) { this.agentId = agentId; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
}
