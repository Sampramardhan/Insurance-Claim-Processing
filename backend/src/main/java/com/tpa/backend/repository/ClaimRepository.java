package com.tpa.backend.repository;

import com.tpa.backend.model.Claim;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.List;

@Repository
public interface ClaimRepository extends JpaRepository<Claim, String> {
    
    // For finding possible duplicate claim
    List<Claim> findByPolicyNumberAndCustomerNameAndCarrierName(String policyNumber, String customerName, String carrierName);
}
