package com.example.ClinicaDefinitiva.features;

import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;
import java.util.Set;

@Service
public class FeatureToggleService {

    private final Map<String, Set<String>> tenantFeatures = new HashMap<>();

    public FeatureToggleService() {
        initDefaultFeatures();
    }

    private void initDefaultFeatures() {
        tenantFeatures.put("dentalcare-plus", Set.of(
            "patients", "appointments", "dentists", "billing", 
            "invoices", "reports", "notifications"
        ));
        
        tenantFeatures.put("sonrisa-perfecta", Set.of(
            "patients", "appointments", "dentists", "billing"
        ));
        
        tenantFeatures.put("default", Set.of(
            "patients", "appointments", "dentists"
        ));
    }

    public boolean isFeatureEnabled(String tenantId, String featureName) {
        Set<String> features = tenantFeatures.getOrDefault(tenantId, tenantFeatures.get("default"));
        return features.contains(featureName);
    }

    public Set<String> getEnabledFeatures(String tenantId) {
        return tenantFeatures.getOrDefault(tenantId, tenantFeatures.get("default"));
    }

    public void enableFeature(String tenantId, String featureName) {
        tenantFeatures.computeIfAbsent(tenantId, k -> tenantFeatures.get("default"))
            .add(featureName);
    }

    public void disableFeature(String tenantId, String featureName) {
        Set<String> features = tenantFeatures.get(tenantId);
        if (features != null) {
            features.remove(featureName);
        }
    }
}
