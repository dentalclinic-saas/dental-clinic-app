package com.example.ClinicaDefinitiva.infrastructure.persistence.tenant.repository;

import com.example.ClinicaDefinitiva.infrastructure.persistence.tenant.entity.TenantFeatureEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface TenantFeatureJpaRepository extends JpaRepository<TenantFeatureEntity, Long> {
    List<TenantFeatureEntity> findByTenantId(Long tenantId);
    Optional<TenantFeatureEntity> findByTenantIdAndFeatureKey(Long tenantId, String featureKey);
    void deleteByTenantId(Long tenantId);
}
