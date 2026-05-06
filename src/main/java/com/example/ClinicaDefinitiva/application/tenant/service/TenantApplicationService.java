package com.example.ClinicaDefinitiva.application.tenant.service;

import com.example.ClinicaDefinitiva.domain.tenant.model.Tenant;
import com.example.ClinicaDefinitiva.domain.tenant.model.TenantBranding;
import com.example.ClinicaDefinitiva.domain.tenant.port.TenantPort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class TenantApplicationService {

    private final TenantPort tenantPort;

    public TenantApplicationService(TenantPort tenantPort) {
        this.tenantPort = tenantPort;
    }

    @Transactional
    public Tenant createTenant(String subdomain, String name, String email) {
        if (tenantPort.findBySubdomain(subdomain).isPresent()) {
            throw new IllegalArgumentException("Subdomain already exists: " + subdomain);
        }

        Tenant tenant = Tenant.create(subdomain, name, email);
        Tenant saved = tenantPort.save(tenant);
        
        TenantBranding defaultBranding = TenantBranding.createDefault(saved.getId());
        tenantPort.saveBranding(defaultBranding);
        
        setupAllFeaturesEnabled(saved.getId());

        return saved;
    }

    @Transactional
    public Tenant createTenantWithBranding(String subdomain, String name, String email,
                                           Map<String, String> colors, String logoUrl) {
        Tenant tenant = createTenant(subdomain, name, email);
        
        TenantBranding branding = TenantBranding.createDefault(tenant.getId());
        if (colors != null) {
            branding.setPrimaryColor(colors.getOrDefault("primary", branding.getPrimaryColor()));
            branding.setSecondaryColor(colors.getOrDefault("secondary", branding.getSecondaryColor()));
            branding.setAccentColor(colors.getOrDefault("accent", branding.getAccentColor()));
        }
        if (logoUrl != null) {
            branding.setWelcomeMessage(name);
        }
        tenantPort.saveBranding(branding);
        
        return tenant;
    }

    @Transactional(readOnly = true)
    public Optional<Tenant> getBySubdomain(String subdomain) {
        return tenantPort.findBySubdomain(subdomain);
    }

    @Transactional(readOnly = true)
    public Optional<Tenant> getById(Long id) {
        return tenantPort.findById(id);
    }

    @Transactional(readOnly = true)
    public List<Tenant> getAll() {
        return tenantPort.findAll();
    }

    @Transactional
    public void deleteTenant(Long id) {
        tenantPort.deleteById(id);
    }

    @Transactional(readOnly = true)
    public TenantBranding getBranding(Long tenantId) {
        return tenantPort.findBrandingByTenantId(tenantId)
                .orElse(TenantBranding.createDefault(tenantId));
    }

    @Transactional
    public TenantBranding updateBranding(Long tenantId, TenantBranding branding) {
        branding.setTenantId(tenantId);
        return tenantPort.saveBranding(branding);
    }

    @Transactional(readOnly = true)
    public Map<String, Boolean> getFeatures(Long tenantId) {
        return tenantPort.getAllFeatures(tenantId);
    }

    @Transactional
    public void setFeature(Long tenantId, String featureKey, boolean enabled) {
        tenantPort.setFeature(tenantId, featureKey, enabled);
    }

    @Transactional(readOnly = true)
    public boolean isFeatureEnabled(Long tenantId, String featureKey) {
        return tenantPort.isFeatureEnabled(tenantId, featureKey);
    }

    private void setupAllFeaturesEnabled(Long tenantId) {
        tenantPort.setFeature(tenantId, "appointments", true);
        tenantPort.setFeature(tenantId, "patients", true);
        tenantPort.setFeature(tenantId, "billing", true);
        tenantPort.setFeature(tenantId, "accounting", true);
        tenantPort.setFeature(tenantId, "reports", true);
        tenantPort.setFeature(tenantId, "contracts", true);
        tenantPort.setFeature(tenantId, "custom_branding", true);
        tenantPort.setFeature(tenantId, "api_access", true);
        tenantPort.setFeature(tenantId, "multi_location", true);
    }
}
