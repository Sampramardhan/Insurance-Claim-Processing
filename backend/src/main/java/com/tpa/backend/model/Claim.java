package com.tpa.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "claims")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Claim {

    @Id
    @Column(name = "claim_id")
    private String claimId;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "processed_at")
    private LocalDateTime processedAt;

    @Column(name = "final_status")
    private String finalStatus; // APPROVED, REJECTED, MANUAL_REVIEW

    @Column(name = "reason")
    private String reason;

    @Column(name = "policy_number")
    private String policyNumber;

    @Column(name = "policy_id")
    private String policyId;

    @Column(name = "customer_name")
    private String customerName;

    @Column(name = "carrier_name")
    private String carrierName;

    @Column(name = "policy_name")
    private String policyName;

    @Column(name = "claim_type")
    private String claimType;

    @Column(name = "claimed_amount")
    private Double claimedAmount;
    
    @OneToMany(mappedBy = "claim", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<ClaimDocument> claimDocuments;

    @OneToMany(mappedBy = "claim", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<ExtractedField> extractedFields;

    @OneToMany(mappedBy = "claim", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<RuleTriggerLog> ruleTriggerLogs;
}
