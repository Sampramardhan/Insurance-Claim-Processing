package com.tpa.backend.ruleengine;

import com.tpa.backend.model.Claim;
import com.tpa.backend.model.RuleTriggerLog;
import com.tpa.backend.repository.ClaimRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class RuleEngineService {

    private final ClaimRepository claimRepository;

    public void evaluateRules(Claim claim, Map<String, String> claimFormData, Map<String, String> combinedDocData, boolean hasClaimForm, boolean hasCombinedDoc) {
        List<RuleTriggerLog> logs = new ArrayList<>();
        String finalStatus = "APPROVED";
        StringBuilder reason = new StringBuilder();

        // 1. Claim form missing -> Reject
        if (!hasClaimForm) {
            finalStatus = "REJECTED";
            logs.add(createLog(claim, "R1", "Claim form missing"));
            reason.append("Claim form missing. ");
        }

        // 2. Combined document missing -> Reject
        if (!hasCombinedDoc) {
            finalStatus = "REJECTED";
            logs.add(createLog(claim, "R2", "Combined document missing"));
            reason.append("Combined document missing. ");
        }

        // 3. Policy inactive on admission date -> Reject
        // Simplifying logic: assuming policy is active for demo purposes, unless admission date is before 2020.
        String admissionDate = claimFormData.get("Admission Date");
        if (admissionDate != null && admissionDate.startsWith("201")) {
            finalStatus = "REJECTED";
            logs.add(createLog(claim, "R3", "Policy inactive on admission date"));
            reason.append("Policy inactive. ");
        }

        // Only evaluate remaining rules if not already rejected
        if (!"REJECTED".equals(finalStatus)) {
            // 4. Policy number missing -> Needs Manual Review
            String policyNumber = claimFormData.get("Policy Number");
            if (policyNumber == null || policyNumber.trim().isEmpty()) {
                finalStatus = "MANUAL_REVIEW";
                logs.add(createLog(claim, "R4", "Policy number missing"));
                reason.append("Policy number missing. ");
            }

            // 5. Patient name mismatch across documents -> Needs Manual Review
            String patientName1 = claimFormData.get("Patient Name");
            String patientName2 = combinedDocData.get("Discharge Patient Name");
            if (patientName1 != null && patientName2 != null && !patientName1.equalsIgnoreCase(patientName2)) {
                finalStatus = "MANUAL_REVIEW";
                logs.add(createLog(claim, "R5", "Patient name mismatch across documents"));
                reason.append("Patient name mismatch. ");
            }

            // 6. Hospital name mismatch across documents -> Needs Manual Review
            String hosp1 = claimFormData.get("Hospital Name");
            String hosp2 = combinedDocData.get("Discharge Hospital Name");
            if (hosp1 != null && hosp2 != null && !hosp1.equalsIgnoreCase(hosp2)) {
                finalStatus = "MANUAL_REVIEW";
                logs.add(createLog(claim, "R6", "Hospital name mismatch across documents"));
                reason.append("Hospital name mismatch. ");
            }

            // 7. Admission/discharge date mismatch -> Needs Manual Review
            String adm1 = claimFormData.get("Admission Date");
            String adm2 = combinedDocData.get("Discharge Admission Date");
            String dis1 = claimFormData.get("Discharge Date");
            String dis2 = combinedDocData.get("Discharge Discharge Date");
            if ((adm1 != null && adm2 != null && !adm1.equals(adm2)) || 
                (dis1 != null && dis2 != null && !dis1.equals(dis2))) {
                finalStatus = "MANUAL_REVIEW";
                logs.add(createLog(claim, "R7", "Admission/discharge date mismatch"));
                reason.append("Dates mismatch. ");
            }

            // 8. Claimed amount > total bill amount -> Needs Manual Review
            try {
                double claimedAmount = Double.parseDouble(claimFormData.getOrDefault("Claimed Amount", "0").replaceAll("[^0-9.]", ""));
                double totalBill = Double.parseDouble(combinedDocData.getOrDefault("Total Bill Amount", "0").replaceAll("[^0-9.]", ""));
                if (claimedAmount > totalBill) {
                    finalStatus = "MANUAL_REVIEW";
                    logs.add(createLog(claim, "R8", "Claimed amount > total bill amount"));
                    reason.append("Claimed amount exceeds bill. ");
                }
            } catch (Exception e) {
                // Ignore parse errors
            }

            // 9. High claim amount > ₹50,000 -> Needs Manual Review
            try {
                double claimedAmount = Double.parseDouble(claimFormData.getOrDefault("Claimed Amount", "0").replaceAll("[^0-9.]", ""));
                if (claimedAmount > 50000) {
                    finalStatus = "MANUAL_REVIEW";
                    logs.add(createLog(claim, "R9", "High claim amount > ₹50,000"));
                    reason.append("High claim amount. ");
                }
            } catch (Exception e) {
                // Ignore parse errors
            }

            // 10. Possible duplicate claim -> Needs Manual Review
            String custName = claimFormData.get("Customer Name");
            String carrierName = claimFormData.get("Carrier Name");
            List<Claim> existingClaims = claimRepository.findByPolicyNumberAndCustomerNameAndCarrierName(policyNumber, custName, carrierName);
            boolean isDuplicate = existingClaims.stream().anyMatch(c -> !c.getClaimId().equals(claim.getClaimId()));
            if (isDuplicate) {
                finalStatus = "MANUAL_REVIEW";
                logs.add(createLog(claim, "R10", "Possible duplicate claim"));
                reason.append("Duplicate claim. ");
            }
        }

        if ("APPROVED".equals(finalStatus)) {
            reason.append("All checks passed.");
        }

        claim.setFinalStatus(finalStatus);
        claim.setReason(reason.toString().trim());
        claim.setRuleTriggerLogs(logs);
    }

    private RuleTriggerLog createLog(Claim claim, String ruleId, String desc) {
        return RuleTriggerLog.builder()
                .claim(claim)
                .ruleId(ruleId)
                .ruleDescription(desc)
                .build();
    }
}
