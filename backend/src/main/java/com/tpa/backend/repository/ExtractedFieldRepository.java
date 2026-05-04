package com.tpa.backend.repository;

import com.tpa.backend.model.ExtractedField;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ExtractedFieldRepository extends JpaRepository<ExtractedField, Long> {
}
