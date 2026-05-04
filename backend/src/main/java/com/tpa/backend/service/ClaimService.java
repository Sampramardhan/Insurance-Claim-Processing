package com.tpa.backend.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tpa.backend.dto.ReviewRequestDto;
import com.tpa.backend.model.Claim;
import com.tpa.backend.model.ClaimDocument;
import com.tpa.backend.model.ExtractedField;
import com.tpa.backend.ocr.OcrService;
import com.tpa.backend.repository.ClaimRepository;
import com.tpa.backend.ruleengine.RuleEngineService;
import com.tpa.backend.storage.StorageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class ClaimService {

    private final StorageService storageService;
    private final OcrService ocrService;
    private final RuleEngineService ruleEngineService;
    private final ClaimRepository claimRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Transactional
    public Claim processClaim(MultipartFile claimForm, MultipartFile combinedDoc) throws Exception {
        String claimId = "CLM-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        
        Claim claim = Claim.builder()
                .claimId(claimId)
                .claimDocuments(new ArrayList<>())
                .extractedFields(new ArrayList<>())
                .build();

        boolean hasClaimForm = claimForm != null && !claimForm.isEmpty();
        boolean hasCombinedDoc = combinedDoc != null && !combinedDoc.isEmpty();

        Map<String, String> claimFormData = new HashMap<>();
        Map<String, String> combinedDocData = new HashMap<>();

        if (hasClaimForm) {
            String path = storageService.storeFile(claimId, claimForm, "CLAIM_FORM");
            claim.getClaimDocuments().add(ClaimDocument.builder()
                    .claim(claim)
                    .documentType("CLAIM_FORM")
                    .filePath(path)
                    .build());
            
            String text = ocrService.extractText(path);
            claimFormData = ocrService.parseClaimForm(text);
            
            for (Map.Entry<String, String> entry : claimFormData.entrySet()) {
                claim.getExtractedFields().add(ExtractedField.builder()
                        .claim(claim)
                        .sourceDocument("CLAIM_FORM")
                        .fieldName(entry.getKey())
                        .fieldValue(entry.getValue())
                        .build());
            }
        }

        if (hasCombinedDoc) {
            String path = storageService.storeFile(claimId, combinedDoc, "COMBINED_DOC");
            claim.getClaimDocuments().add(ClaimDocument.builder()
                    .claim(claim)
                    .documentType("COMBINED_DOC")
                    .filePath(path)
                    .build());
            
            String text = ocrService.extractText(path);
            combinedDocData = ocrService.parseCombinedDocument(text);
            
            for (Map.Entry<String, String> entry : combinedDocData.entrySet()) {
                claim.getExtractedFields().add(ExtractedField.builder()
                        .claim(claim)
                        .sourceDocument("COMBINED_DOC")
                        .fieldName(entry.getKey())
                        .fieldValue(entry.getValue())
                        .build());
            }
        }

        // Save Extracted JSON
        Map<String, Object> allData = new HashMap<>();
        allData.put("claimForm", claimFormData);
        allData.put("combinedDocument", combinedDocData);
        storageService.saveJson(claimId, objectMapper.writeValueAsString(allData));

        // Populate Claim basic details
        claim.setPolicyNumber(claimFormData.get("Policy Number"));
        claim.setPolicyId(claimFormData.get("Policy ID"));
        claim.setCustomerName(claimFormData.get("Customer Name"));
        claim.setCarrierName(claimFormData.get("Carrier Name"));
        claim.setPolicyName(claimFormData.get("Policy Name"));
        claim.setClaimType(claimFormData.get("Claim Type"));
        try {
            claim.setClaimedAmount(Double.parseDouble(claimFormData.getOrDefault("Claimed Amount", "0").replaceAll("[^0-9.]", "")));
        } catch (Exception e) {
            claim.setClaimedAmount(0.0);
        }

        // Run Rule Engine
        ruleEngineService.evaluateRules(claim, claimFormData, combinedDocData, hasClaimForm, hasCombinedDoc);
        claim.setProcessedAt(LocalDateTime.now());

        return claimRepository.save(claim);
    }

    @Transactional
    public Claim processManualReview(String claimId, ReviewRequestDto request) {
        Claim claim = claimRepository.findById(claimId).orElseThrow(() -> new RuntimeException("Claim not found"));
        
        // Update status and reason
        claim.setFinalStatus(request.getDecision());
        claim.setReason("Manual Review Decision: " + request.getDecision() + ". Notes: " + request.getReviewNotes());
        
        // Optionally update extracted fields if provided
        if (request.getUpdatedFields() != null && !request.getUpdatedFields().isEmpty()) {
            for (ExtractedField field : claim.getExtractedFields()) {
                if (request.getUpdatedFields().containsKey(field.getFieldName())) {
                    field.setFieldValue(request.getUpdatedFields().get(field.getFieldName()));
                }
            }
        }
        
        claim.setProcessedAt(LocalDateTime.now());
        return claimRepository.save(claim);
    }

    public List<Claim> findDuplicates(String claimId) {
        Claim claim = claimRepository.findById(claimId).orElseThrow(() -> new RuntimeException("Claim not found"));
        List<Claim> allMatching = claimRepository.findByPolicyNumberAndCustomerNameAndCarrierName(
                claim.getPolicyNumber(), claim.getCustomerName(), claim.getCarrierName());
        
        return allMatching.stream()
                .filter(c -> !c.getClaimId().equals(claimId))
                .toList();
    }
}
