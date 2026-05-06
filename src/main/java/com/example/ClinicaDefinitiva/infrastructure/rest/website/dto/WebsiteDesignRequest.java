package com.example.ClinicaDefinitiva.infrastructure.rest.website.dto;

import java.util.List;
import java.util.Map;

public record WebsiteDesignRequest(
    Map<String, Object> theme,
    List<SectionData> sections,
    boolean published,
    String customCss
) {}

class SectionData {
    public String type;
    public String id;
    public Map<String, Object> content;
    public Map<String, Object> styles;
    public int order;

    public SectionData() {}
}
