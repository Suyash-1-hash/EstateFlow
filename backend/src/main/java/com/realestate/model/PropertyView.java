package com.realestate.model;

import java.math.BigDecimal;

public class PropertyView {
    private Integer propertyId;
    private String address;
    private String city;
    private String listingType;
    private BigDecimal price;
    private Integer bedrooms;
    private BigDecimal size;
    private Integer ownerId;
    private Integer agentId;
    private String agentName;
    private BigDecimal agentRating;
    private Integer saleId;
    private Integer rentalId;
    private String status;

    public Integer getPropertyId() { return propertyId; }
    public void setPropertyId(Integer propertyId) { this.propertyId = propertyId; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getListingType() { return listingType; }
    public void setListingType(String listingType) { this.listingType = listingType; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public Integer getBedrooms() { return bedrooms; }
    public void setBedrooms(Integer bedrooms) { this.bedrooms = bedrooms; }
    public BigDecimal getSize() { return size; }
    public void setSize(BigDecimal size) { this.size = size; }
    public Integer getOwnerId() { return ownerId; }
    public void setOwnerId(Integer ownerId) { this.ownerId = ownerId; }
    public Integer getAgentId() { return agentId; }
    public void setAgentId(Integer agentId) { this.agentId = agentId; }
    public String getAgentName() { return agentName; }
    public void setAgentName(String agentName) { this.agentName = agentName; }
    public BigDecimal getAgentRating() { return agentRating; }
    public void setAgentRating(BigDecimal agentRating) { this.agentRating = agentRating; }
    public Integer getSaleId() { return saleId; }
    public void setSaleId(Integer saleId) { this.saleId = saleId; }
    public Integer getRentalId() { return rentalId; }
    public void setRentalId(Integer rentalId) { this.rentalId = rentalId; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
