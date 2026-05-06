package com.example.ClinicaDefinitiva.infrastructure.persistence.tenant.repository;

import com.example.ClinicaDefinitiva.infrastructure.persistence.tenant.entity.TenantEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface TenantJpaRepository extends JpaRepository<TenantEntity, Long> {
    Optional<TenantEntity> findBySubdomain(String subdomain);
    Optional<TenantEntity> findByEmail(String email);
    boolean existsBySubdomain(String subdomain);
}
