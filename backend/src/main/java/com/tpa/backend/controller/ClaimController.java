package com.tpa.backend.controller;

import com.tpa.backend.dto.ClaimResponseDto;
import com.tpa.backend.dto.ReviewRequestDto;
import com.tpa.backend.model.Claim;
import com.tpa.backend.pdf.PdfService;
import com.tpa.backend.repository.ClaimRepository;
import com.tpa.backend.service.ClaimService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/claims")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class ClaimController {

    private final ClaimService claimService;
    private final ClaimRepository claimRepository;
    private final PdfService pdfService;

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> uploadClaim(
            @RequestParam("claimForm") MultipartFile claimForm,
            @RequestParam("combinedDoc") MultipartFile combinedDoc) {
        
        try {
            if (claimForm == null || combinedDoc == null) {
                return ResponseEntity.badRequest().body("Both claim form and combined document are required.");
            }
            
            Claim claim = claimService.processClaim(claimForm, combinedDoc);
            return ResponseEntity.ok(mapToDto(claim));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error processing claim: " + e.getMessage());
        }
    }

    @GetMapping
    public ResponseEntity<List<ClaimResponseDto>> getAllClaims() {
        List<Claim> claims = claimRepository.findAll();
        List<ClaimResponseDto> dtos = claims.stream().map(this::mapToDto).collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/{claimId}")
    public ResponseEntity<?> getClaimById(@PathVariable String claimId) {
        return claimRepository.findById(claimId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{claimId}/export")
    public ResponseEntity<byte[]> exportClaimPdf(@PathVariable String claimId) {
        try {
            Claim claim = claimRepository.findById(claimId).orElseThrow();
            byte[] pdfBytes = pdfService.generateClaimPdf(claim);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("filename", "claim_" + claimId + ".pdf");
            
            return new ResponseEntity<>(pdfBytes, headers, HttpStatus.OK);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PutMapping("/{claimId}/review")
    public ResponseEntity<?> manualReview(@PathVariable String claimId, @RequestBody ReviewRequestDto request) {
        try {
            Claim claim = claimService.processManualReview(claimId, request);
            return ResponseEntity.ok(claim);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error processing review: " + e.getMessage());
        }
    }

    @GetMapping("/{claimId}/duplicates")
    public ResponseEntity<List<Claim>> getDuplicates(@PathVariable String claimId) {
        try {
            List<Claim> duplicates = claimService.findDuplicates(claimId);
            return ResponseEntity.ok(duplicates);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    private ClaimResponseDto mapToDto(Claim claim) {
        ClaimResponseDto dto = new ClaimResponseDto();
        dto.setClaimId(claim.getClaimId());
        dto.setPolicyNumber(claim.getPolicyNumber());
        dto.setCustomerName(claim.getCustomerName());
        dto.setCarrierName(claim.getCarrierName());
        dto.setPolicyName(claim.getPolicyName());
        dto.setCreatedAt(claim.getCreatedAt());
        dto.setProcessedAt(claim.getProcessedAt());
        dto.setFinalStatus(claim.getFinalStatus());
        dto.setReason(claim.getReason());
        return dto;
    }
}
