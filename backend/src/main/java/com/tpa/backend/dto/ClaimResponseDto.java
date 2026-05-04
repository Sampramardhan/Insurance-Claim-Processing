package com.tpa.backend.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ClaimResponseDto {
    private String claimId;
    private String policyNumber;
    private String customerName;
    private String carrierName;
    private String policyName;
    private LocalDateTime createdAt;
    private LocalDateTime processedAt;
    private String finalStatus;
    private String reason;
}
