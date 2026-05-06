package com.example.ClinicaDefinitiva.domain.tenant.port;

import com.example.ClinicaDefinitiva.domain.tenant.model.Tenant;
import com.example.ClinicaDefinitiva.domain.tenant.model.TenantBranding;
import com.example.ClinicaDefinitiva.domain.tenant.model.TenantFeature;

import java.util.List;
import java.util.Map;
import java.util.Optional;

public interface TenantPort {

    Tenant save(Tenant tenant);
    Optional<Tenant> findById(Long id);
    Optional<Tenant> findBySubdomain(String subdomain);
    List<Tenant> findAll();
    void deleteById(Long id);

    TenantBranding saveBranding(TenantBranding branding);
    Optional<TenantBranding> findBrandingByTenantId(Long tenantId);

    List<TenantFeature> getFeaturesByTenantId(Long tenantId);
    boolean isFeatureEnabled(Long tenantId, String featureKey);
    void setFeature(Long tenantId, String featureKey, boolean enabled);
    Map<String, Boolean> getAllFeatures(Long tenantId);
}
