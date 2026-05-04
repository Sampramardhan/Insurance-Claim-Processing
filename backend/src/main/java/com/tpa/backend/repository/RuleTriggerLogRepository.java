package com.tpa.backend.repository;

import com.tpa.backend.model.RuleTriggerLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RuleTriggerLogRepository extends JpaRepository<RuleTriggerLog, Long> {
}
