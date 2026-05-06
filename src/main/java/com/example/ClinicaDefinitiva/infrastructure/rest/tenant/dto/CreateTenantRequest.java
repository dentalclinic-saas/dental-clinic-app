package com.example.ClinicaDefinitiva.infrastructure.rest.tenant.dto;

public class CreateTenantRequest {
    private String subdomain;
    private String name;
    private String email;

    public String getSubdomain() { return subdomain; }
    public void setSubdomain(String subdomain) { this.subdomain = subdomain; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
}
