package com.example.ClinicaDefinitiva.infrastructure.persistence.tenant.adapter;

import com.example.ClinicaDefinitiva.domain.tenant.model.Tenant;
import com.example.ClinicaDefinitiva.domain.tenant.model.TenantBranding;
import com.example.ClinicaDefinitiva.domain.tenant.model.TenantFeature;
import com.example.ClinicaDefinitiva.domain.tenant.port.TenantPort;
import com.example.ClinicaDefinitiva.infrastructure.persistence.tenant.entity.TenantBrandingEntity;
import com.example.ClinicaDefinitiva.infrastructure.persistence.tenant.entity.TenantEntity;
import com.example.ClinicaDefinitiva.infrastructure.persistence.tenant.entity.TenantFeatureEntity;
import com.example.ClinicaDefinitiva.infrastructure.persistence.tenant.repository.TenantBrandingJpaRepository;
import com.example.ClinicaDefinitiva.infrastructure.persistence.tenant.repository.TenantFeatureJpaRepository;
import com.example.ClinicaDefinitiva.infrastructure.persistence.tenant.repository.TenantJpaRepository;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Component
public class TenantAdapter implements TenantPort {

    private final TenantJpaRepository tenantRepo;
    private final TenantBrandingJpaRepository brandingRepo;
    private final TenantFeatureJpaRepository featureRepo;

    public TenantAdapter(TenantJpaRepository tenantRepo,
                        TenantBrandingJpaRepository brandingRepo,
                        TenantFeatureJpaRepository featureRepo) {
        this.tenantRepo = tenantRepo;
        this.brandingRepo = brandingRepo;
        this.featureRepo = featureRepo;
    }

    @Override
    public Tenant save(Tenant tenant) {
        TenantEntity entity = toEntity(tenant);
        if (tenant.getId() == null) {
            entity.setCreatedAt(java.time.LocalDateTime.now());
        } else {
            entity.setUpdatedAt(java.time.LocalDateTime.now());
        }
        TenantEntity saved = tenantRepo.save(entity);
        return toDomain(saved);
    }

    @Override
    public Optional<Tenant> findById(Long id) {
        return tenantRepo.findById(id).map(this::toDomain);
    }

    @Override
    public Optional<Tenant> findBySubdomain(String subdomain) {
        return tenantRepo.findBySubdomain(subdomain).map(this::toDomain);
    }

    @Override
    public List<Tenant> findAll() {
        return tenantRepo.findAll().stream().map(this::toDomain).collect(Collectors.toList());
    }

    @Override
    public void deleteById(Long id) {
        featureRepo.deleteByTenantId(id);
        brandingRepo.findByTenantId(id).ifPresent(b -> brandingRepo.delete(b));
        tenantRepo.deleteById(id);
    }

    @Override
    public TenantBranding saveBranding(TenantBranding branding) {
        TenantBrandingEntity entity = toBrandingEntity(branding);
        TenantBrandingEntity saved = brandingRepo.save(entity);
        return toBrandingDomain(saved);
    }

    @Override
    public Optional<TenantBranding> findBrandingByTenantId(Long tenantId) {
        return brandingRepo.findByTenantId(tenantId).map(this::toBrandingDomain);
    }

    @Override
    public List<TenantFeature> getFeaturesByTenantId(Long tenantId) {
        return featureRepo.findByTenantId(tenantId).stream()
                .map(this::toFeatureDomain)
                .collect(Collectors.toList());
    }

    @Override
    public boolean isFeatureEnabled(Long tenantId, String featureKey) {
        return featureRepo.findByTenantIdAndFeatureKey(tenantId, featureKey)
                .map(TenantFeatureEntity::getEnabled)
                .orElse(false);
    }

    @Override
    public void setFeature(Long tenantId, String featureKey, boolean enabled) {
        TenantFeatureEntity entity = featureRepo.findByTenantIdAndFeatureKey(tenantId, featureKey)
                .orElse(new TenantFeatureEntity());
        TenantEntity tenant = tenantRepo.findById(tenantId)
                .orElseThrow(() -> new RuntimeException("Tenant not found"));
        entity.setTenant(tenant);
        entity.setFeatureKey(featureKey);
        entity.setEnabled(enabled);
        featureRepo.save(entity);
    }

    @Override
    public Map<String, Boolean> getAllFeatures(Long tenantId) {
        Map<String, Boolean> features = new HashMap<>();
        featureRepo.findByTenantId(tenantId).forEach(f ->
                features.put(f.getFeatureKey(), f.getEnabled())
        );
        return features;
    }

    private TenantEntity toEntity(Tenant domain) {
        TenantEntity entity = new TenantEntity();
        entity.setId(domain.getId());
        entity.setSubdomain(domain.getSubdomain());
        entity.setName(domain.getName());
        entity.setLegalName(domain.getLegalName());
        entity.setNit(domain.getNit());
        entity.setEmail(domain.getEmail());
        entity.setPhone(domain.getPhone());
        entity.setAddress(domain.getAddress());
        entity.setLogoUrl(domain.getLogoUrl());
        entity.setPlan("STANDARD");
        entity.setStatus(domain.getStatus());
        entity.setMaxPatients(null);
        entity.setMaxDentists(null);
        entity.setMaxAppointmentsPerMonth(null);
        entity.setCreatedAt(domain.getCreatedAt());
        entity.setUpdatedAt(domain.getUpdatedAt());
        entity.setTrialEndsAt(null);
        entity.setSubscriptionEndsAt(null);
        return entity;
    }

    private Tenant toDomain(TenantEntity entity) {
        Tenant tenant = new Tenant();
        tenant.setId(entity.getId());
        tenant.setSubdomain(entity.getSubdomain());
        tenant.setName(entity.getName());
        tenant.setLegalName(entity.getLegalName());
        tenant.setNit(entity.getNit());
        tenant.setEmail(entity.getEmail());
        tenant.setPhone(entity.getPhone());
        tenant.setAddress(entity.getAddress());
        tenant.setLogoUrl(entity.getLogoUrl());
        tenant.setStatus(entity.getStatus());
        tenant.setCreatedAt(entity.getCreatedAt());
        tenant.setUpdatedAt(entity.getUpdatedAt());
        return tenant;
    }

    private TenantBrandingEntity toBrandingEntity(TenantBranding domain) {
        TenantBrandingEntity entity = new TenantBrandingEntity();
        entity.setId(domain.getId());
        TenantEntity tenant = new TenantEntity();
        tenant.setId(domain.getTenantId());
        entity.setTenant(tenant);
        entity.setPrimaryColor(domain.getPrimaryColor());
        entity.setSecondaryColor(domain.getSecondaryColor());
        entity.setAccentColor(domain.getAccentColor());
        entity.setBackgroundColor(domain.getBackgroundColor());
        entity.setSurfaceColor(domain.getSurfaceColor());
        entity.setTextColor(domain.getTextColor());
        entity.setFontFamily(domain.getFontFamily());
        entity.setWelcomeMessage(domain.getWelcomeMessage());
        entity.setFooterText(domain.getFooterText());
        return entity;
    }

    private TenantBranding toBrandingDomain(TenantBrandingEntity entity) {
        TenantBranding branding = new TenantBranding();
        branding.setId(entity.getId());
        branding.setTenantId(entity.getTenant().getId());
        branding.setPrimaryColor(entity.getPrimaryColor());
        branding.setSecondaryColor(entity.getSecondaryColor());
        branding.setAccentColor(entity.getAccentColor());
        branding.setBackgroundColor(entity.getBackgroundColor());
        branding.setSurfaceColor(entity.getSurfaceColor());
        branding.setTextColor(entity.getTextColor());
        branding.setFontFamily(entity.getFontFamily());
        branding.setWelcomeMessage(entity.getWelcomeMessage());
        branding.setFooterText(entity.getFooterText());
        return branding;
    }

    private TenantFeatureEntity toFeatureEntity(TenantFeature domain) {
        TenantFeatureEntity entity = new TenantFeatureEntity();
        entity.setId(domain.getId());
        TenantEntity tenant = new TenantEntity();
        tenant.setId(domain.getTenantId());
        entity.setTenant(tenant);
        entity.setFeatureKey(domain.getFeatureKey());
        entity.setEnabled(domain.getEnabled());
        return entity;
    }

    private TenantFeature toFeatureDomain(TenantFeatureEntity entity) {
        TenantFeature feature = new TenantFeature();
        feature.setId(entity.getId());
        feature.setTenantId(entity.getTenant().getId());
        feature.setFeatureKey(entity.getFeatureKey());
        feature.setEnabled(entity.getEnabled());
        return feature;
    }
}
