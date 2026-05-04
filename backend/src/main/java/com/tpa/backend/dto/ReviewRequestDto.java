package com.tpa.backend.dto;

import lombok.Data;
import java.util.Map;

@Data
public class ReviewRequestDto {
    private String decision; // APPROVED or REJECTED
    private String reviewNotes;
    private Map<String, String> updatedFields;
}
