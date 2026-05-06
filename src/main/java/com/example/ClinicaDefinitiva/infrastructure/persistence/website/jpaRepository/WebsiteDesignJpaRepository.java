package com.example.ClinicaDefinitiva.infrastructure.persistence.website.jpaRepository;

import com.example.ClinicaDefinitiva.infrastructure.persistence.website.entity.WebsiteDesignEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface WebsiteDesignJpaRepository extends JpaRepository<WebsiteDesignEntity, Long> {
    Optional<WebsiteDesignEntity> findByTenantId(Long tenantId);
}
