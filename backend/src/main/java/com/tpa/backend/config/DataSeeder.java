package com.tpa.backend.config;

import com.tpa.backend.model.Claim;
import com.tpa.backend.model.ExtractedField;
import com.tpa.backend.model.RuleTriggerLog;
import com.tpa.backend.repository.ClaimRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final ClaimRepository claimRepository;

    @Override
    public void run(String... args) throws Exception {
        if (claimRepository.count() >= 20) {
            log.info("Database already seeded with claims.");
            return;
        }

        long claimsToCreate = 20 - claimRepository.count();
        log.info("Seeding database with {} mock claims...", claimsToCreate);
        
        String[] statuses = {"APPROVED", "REJECTED", "MANUAL_REVIEW"};
        String[] customers = {"Raghav Sharma", "Aditi Patel", "Rajesh Kumar", "Priya Singh", "Amit Desai"};
        String[] hospitals = {"CityCare Multispeciality Hospital", "Apollo Life", "Fortis Health", "Max Care", "Sanjeevani Clinic"};
        String[] policies = {"Gold Health Protection Plan", "Silver Plus Health", "Family Floater Elite", "Individual Standard", "Senior Citizen Care"};
        String[] carriers = {"HealthSecure Insurance Ltd", "Star Health", "HDFC Ergo", "ICICI Lombard", "Bajaj Allianz"};
        String[] reasons = {"All checks passed.", "Policy inactive.", "Claim form missing.", "Patient name mismatch.", "Claimed amount exceeds bill."};

        Random random = new Random();

        List<Claim> claims = new ArrayList<>();

        for (int i = 0; i < claimsToCreate; i++) {
            String claimId = "CLM-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
            String status = statuses[random.nextInt(statuses.length)];
            String customer = customers[random.nextInt(customers.length)];
            String policyNumber = "POL" + (100000000 + random.nextInt(900000000));
            
            Claim claim = Claim.builder()
                    .claimId(claimId)
                    .createdAt(LocalDateTime.now().minusDays(random.nextInt(30)).minusHours(random.nextInt(24)))
                    .processedAt(LocalDateTime.now().minusDays(random.nextInt(10)))
                    .finalStatus(status)
                    .reason(status.equals("APPROVED") ? reasons[0] : reasons[random.nextInt(reasons.length - 1) + 1])
                    .policyNumber(policyNumber)
                    .policyId("PID" + (100000 + random.nextInt(900000)))
                    .customerName(customer)
                    .carrierName(carriers[random.nextInt(carriers.length)])
                    .policyName(policies[random.nextInt(policies.length)])
                    .claimType(random.nextBoolean() ? "Reimbursement" : "Cashless")
                    .claimedAmount((double) (10000 + random.nextInt(90000)))
                    .claimDocuments(new ArrayList<>())
                    .extractedFields(new ArrayList<>())
                    .ruleTriggerLogs(new ArrayList<>())
                    .build();

            // Add some mock extracted fields
            claim.getExtractedFields().add(createField(claim, "CLAIM_FORM", "Patient Name", customer));
            claim.getExtractedFields().add(createField(claim, "CLAIM_FORM", "Hospital Name", hospitals[random.nextInt(hospitals.length)]));
            claim.getExtractedFields().add(createField(claim, "COMBINED_DOC", "Total Bill Amount", String.valueOf(claim.getClaimedAmount() + random.nextInt(5000))));

            // Add some mock rule trigger logs if not approved
            if (!status.equals("APPROVED")) {
                claim.getRuleTriggerLogs().add(RuleTriggerLog.builder()
                        .claim(claim)
                        .ruleId("R" + (random.nextInt(10) + 1))
                        .ruleDescription("Triggered rule description for demo")
                        .build());
            }

            claims.add(claim);
        }

        claimRepository.saveAll(claims);
        log.info("Finished seeding 20 mock claims.");
    }

    private ExtractedField createField(Claim claim, String doc, String name, String value) {
        return ExtractedField.builder()
                .claim(claim)
                .sourceDocument(doc)
                .fieldName(name)
                .fieldValue(value)
                .build();
    }
}
