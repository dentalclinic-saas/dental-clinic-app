package com.example.ClinicaDefinitiva.domain.tenant.model;

public class TenantBranding {

    private Long id;
    private Long tenantId;
    private String primaryColor;
    private String secondaryColor;
    private String accentColor;
    private String backgroundColor;
    private String surfaceColor;
    private String textColor;
    private String fontFamily;
    private String welcomeMessage;
    private String footerText;

    public TenantBranding() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getTenantId() { return tenantId; }
    public void setTenantId(Long tenantId) { this.tenantId = tenantId; }

    public String getPrimaryColor() { return primaryColor; }
    public void setPrimaryColor(String primaryColor) { this.primaryColor = primaryColor; }

    public String getSecondaryColor() { return secondaryColor; }
    public void setSecondaryColor(String secondaryColor) { this.secondaryColor = secondaryColor; }

    public String getAccentColor() { return accentColor; }
    public void setAccentColor(String accentColor) { this.accentColor = accentColor; }

    public String getBackgroundColor() { return backgroundColor; }
    public void setBackgroundColor(String backgroundColor) { this.backgroundColor = backgroundColor; }

    public String getSurfaceColor() { return surfaceColor; }
    public void setSurfaceColor(String surfaceColor) { this.surfaceColor = surfaceColor; }

    public String getTextColor() { return textColor; }
    public void setTextColor(String textColor) { this.textColor = textColor; }

    public String getFontFamily() { return fontFamily; }
    public void setFontFamily(String fontFamily) { this.fontFamily = fontFamily; }

    public String getWelcomeMessage() { return welcomeMessage; }
    public void setWelcomeMessage(String welcomeMessage) { this.welcomeMessage = welcomeMessage; }

    public String getFooterText() { return footerText; }
    public void setFooterText(String footerText) { this.footerText = footerText; }

    public static TenantBranding createDefault(Long tenantId) {
        TenantBranding branding = new TenantBranding();
        branding.setTenantId(tenantId);
        branding.setPrimaryColor("#2563eb");
        branding.setSecondaryColor("#1e40af");
        branding.setAccentColor("#10b981");
        branding.setBackgroundColor("#ffffff");
        branding.setSurfaceColor("#f8fafc");
        branding.setTextColor("#1e293b");
        branding.setFontFamily("Inter, sans-serif");
        branding.setWelcomeMessage("Bienvenido a tu clínica dental");
        branding.setFooterText("© 2026 - Sistema de Gestión Dental");
        return branding;
    }
}
