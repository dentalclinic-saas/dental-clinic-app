package com.example.ClinicaDefinitiva.domain.tenant.model;

public class TenantFeature {

    private Long id;
    private Long tenantId;
    private String featureKey;
    private Boolean enabled;

    public TenantFeature() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getTenantId() { return tenantId; }
    public void setTenantId(Long tenantId) { this.tenantId = tenantId; }

    public String getFeatureKey() { return featureKey; }
    public void setFeatureKey(String featureKey) { this.featureKey = featureKey; }

    public Boolean getEnabled() { return enabled; }
    public void setEnabled(Boolean enabled) { this.enabled = enabled; }

    public static TenantFeature create(Long tenantId, String featureKey, boolean enabled) {
        TenantFeature feature = new TenantFeature();
        feature.setTenantId(tenantId);
        feature.setFeatureKey(featureKey);
        feature.setEnabled(enabled);
        return feature;
    }
}
