package com.realestate.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class UpdateRequestStatusDto {
    @NotBlank
    @Pattern(regexp = "approved|rejected")
    private String status;

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
