package com.example.ClinicaDefinitiva.infrastructure.rest.tenant.dto;

import java.util.Map;

public class TenantConfigResponse {
    private Long id;
    private String name;
    private String subdomain;
    private String logoUrl;
    private Map<String, String> colors;
    private String fontFamily;
    private String welcomeMessage;
    private String footerText;
    private Map<String, Boolean> features;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getSubdomain() { return subdomain; }
    public void setSubdomain(String subdomain) { this.subdomain = subdomain; }

    public String getLogoUrl() { return logoUrl; }
    public void setLogoUrl(String logoUrl) { this.logoUrl = logoUrl; }

    public Map<String, String> getColors() { return colors; }
    public void setColors(Map<String, String> colors) { this.colors = colors; }

    public String getFontFamily() { return fontFamily; }
    public void setFontFamily(String fontFamily) { this.fontFamily = fontFamily; }

    public String getWelcomeMessage() { return welcomeMessage; }
    public void setWelcomeMessage(String welcomeMessage) { this.welcomeMessage = welcomeMessage; }

    public String getFooterText() { return footerText; }
    public void setFooterText(String footerText) { this.footerText = footerText; }

    public Map<String, Boolean> getFeatures() { return features; }
    public void setFeatures(Map<String, Boolean> features) { this.features = features; }
}
