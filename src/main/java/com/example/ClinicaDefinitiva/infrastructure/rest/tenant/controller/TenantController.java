package com.example.ClinicaDefinitiva.infrastructure.rest.tenant.controller;

import com.example.ClinicaDefinitiva.application.tenant.service.TenantApplicationService;
import com.example.ClinicaDefinitiva.domain.tenant.model.Tenant;
import com.example.ClinicaDefinitiva.domain.tenant.model.TenantBranding;
import com.example.ClinicaDefinitiva.infrastructure.rest.tenant.dto.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/tenant")
public class TenantController {

    private final TenantApplicationService tenantService;

    public TenantController(TenantApplicationService tenantService) {
        this.tenantService = tenantService;
    }

    @GetMapping("/config")
    public ResponseEntity<TenantConfigResponse> getTenantConfig(
            @RequestHeader(value = "X-Tenant-ID", required = false) String tenantId,
            @RequestHeader(value = "Host", required = false) String host) {

        String subdomain = extractSubdomain(tenantId, host);
        if (subdomain == null) {
            return ResponseEntity.badRequest().build();
        }

        return tenantService.getBySubdomain(subdomain)
                .map(tenant -> {
                    TenantBranding branding = tenantService.getBranding(tenant.getId());
                    Map<String, Boolean> features = tenantService.getFeatures(tenant.getId());

                    TenantConfigResponse response = new TenantConfigResponse();
                    response.setId(tenant.getId());
                    response.setName(tenant.getName());
                    response.setSubdomain(tenant.getSubdomain());
                    response.setLogoUrl(tenant.getLogoUrl());
                    response.setColors(Map.of(
                            "primary", branding.getPrimaryColor(),
                            "secondary", branding.getSecondaryColor(),
                            "accent", branding.getAccentColor(),
                            "background", branding.getBackgroundColor(),
                            "surface", branding.getSurfaceColor(),
                            "text", branding.getTextColor()
                    ));
                    response.setFontFamily(branding.getFontFamily());
                    response.setWelcomeMessage(branding.getWelcomeMessage());
                    response.setFooterText(branding.getFooterText());
                    response.setFeatures(features);

                    return ResponseEntity.ok(response);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<TenantResponse> createTenant(@RequestBody CreateTenantRequest request) {
        Tenant tenant = tenantService.createTenant(
                request.getSubdomain(),
                request.getName(),
                request.getEmail()
        );

        TenantResponse response = toResponse(tenant);
        return ResponseEntity
                .created(URI.create("/api/tenant/" + tenant.getId()))
                .body(response);
    }

    @GetMapping
    public ResponseEntity<List<TenantResponse>> getAllTenants() {
        List<TenantResponse> tenants = tenantService.getAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(tenants);
    }

    @GetMapping("/{id}")
    public ResponseEntity<TenantResponse> getTenant(@PathVariable Long id) {
        return tenantService.getById(id)
                .map(tenant -> ResponseEntity.ok(toResponse(tenant)))
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/branding")
    public ResponseEntity<TenantBrandingResponse> updateBranding(
            @PathVariable Long id,
            @RequestBody UpdateBrandingRequest request) {

        TenantBranding branding = new TenantBranding();
        branding.setPrimaryColor(request.getPrimaryColor());
        branding.setSecondaryColor(request.getSecondaryColor());
        branding.setAccentColor(request.getAccentColor());
        branding.setBackgroundColor(request.getBackgroundColor());
        branding.setSurfaceColor(request.getSurfaceColor());
        branding.setTextColor(request.getTextColor());
        branding.setFontFamily(request.getFontFamily());
        branding.setWelcomeMessage(request.getWelcomeMessage());
        branding.setFooterText(request.getFooterText());

        TenantBranding saved = tenantService.updateBranding(id, branding);
        return ResponseEntity.ok(toBrandingResponse(saved));
    }

    @GetMapping("/{id}/features")
    public ResponseEntity<Map<String, Boolean>> getFeatures(@PathVariable Long id) {
        return ResponseEntity.ok(tenantService.getFeatures(id));
    }

    @PutMapping("/{id}/features/{featureKey}")
    public ResponseEntity<Void> setFeature(
            @PathVariable Long id,
            @PathVariable String featureKey,
            @RequestBody SetFeatureRequest request) {

        tenantService.setFeature(id, featureKey, request.getEnabled());
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTenant(@PathVariable Long id) {
        tenantService.deleteTenant(id);
        return ResponseEntity.noContent().build();
    }

    private String extractSubdomain(String tenantIdHeader, String host) {
        if (tenantIdHeader != null && !tenantIdHeader.isEmpty()) {
            return tenantIdHeader;
        }
        if (host != null && host.contains(".")) {
            String subdomain = host.split("\\.")[0];
            if (!subdomain.equals("www") && !subdomain.equals("localhost")) {
                return subdomain;
            }
        }
        return tenantIdHeader;
    }

    private TenantResponse toResponse(Tenant tenant) {
        TenantResponse response = new TenantResponse();
        response.setId(tenant.getId());
        response.setSubdomain(tenant.getSubdomain());
        response.setName(tenant.getName());
        response.setLegalName(tenant.getLegalName());
        response.setNit(tenant.getNit());
        response.setEmail(tenant.getEmail());
        response.setPhone(tenant.getPhone());
        response.setStatus(tenant.getStatus());
        response.setCreatedAt(tenant.getCreatedAt());
        return response;
    }

    private TenantBrandingResponse toBrandingResponse(TenantBranding branding) {
        TenantBrandingResponse response = new TenantBrandingResponse();
        response.setId(branding.getId());
        response.setTenantId(branding.getTenantId());
        response.setPrimaryColor(branding.getPrimaryColor());
        response.setSecondaryColor(branding.getSecondaryColor());
        response.setAccentColor(branding.getAccentColor());
        response.setBackgroundColor(branding.getBackgroundColor());
        response.setSurfaceColor(branding.getSurfaceColor());
        response.setTextColor(branding.getTextColor());
        response.setFontFamily(branding.getFontFamily());
        response.setWelcomeMessage(branding.getWelcomeMessage());
        response.setFooterText(branding.getFooterText());
        return response;
    }
}
