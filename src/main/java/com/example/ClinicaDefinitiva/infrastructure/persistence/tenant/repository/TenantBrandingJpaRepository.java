package com.example.ClinicaDefinitiva.infrastructure.persistence.tenant.repository;

import com.example.ClinicaDefinitiva.infrastructure.persistence.tenant.entity.TenantBrandingEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface TenantBrandingJpaRepository extends JpaRepository<TenantBrandingEntity, Long> {
    Optional<TenantBrandingEntity> findByTenantId(Long tenantId);
}
