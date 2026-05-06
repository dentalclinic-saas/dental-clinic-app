package com.example.ClinicaDefinitiva.infrastructure.rest.website.controller;

import com.example.ClinicaDefinitiva.infrastructure.persistence.website.entity.WebsiteDesignEntity;
import com.example.ClinicaDefinitiva.infrastructure.persistence.website.jpaRepository.WebsiteDesignJpaRepository;
import com.example.ClinicaDefinitiva.infrastructure.rest.website.dto.WebsiteDesignRequest;
import com.example.ClinicaDefinitiva.infrastructure.security.adapter.CustomUserDetails;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/website-design")
public class WebsiteDesignController {

    private final WebsiteDesignJpaRepository repository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public WebsiteDesignController(WebsiteDesignJpaRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public ResponseEntity<?> getDesign(@AuthenticationPrincipal CustomUserDetails userDetails) {
        Long tenantId = userDetails.getRols().isEmpty() ? 1L : 1L;
        return repository.findByTenantId(tenantId)
                .map(entity -> {
                    try {
                        return ResponseEntity.ok(Map.of(
                                "id", entity.getId(),
                                "theme", objectMapper.readValue(entity.getThemeJson(), Map.class),
                                "sections", objectMapper.readValue(entity.getDesignJson(), java.util.List.class),
                                "isPublished", entity.isPublished(),
                                "customCss", entity.getCustomCss(),
                                "updatedAt", entity.getUpdatedAt()
                        ));
                    } catch (Exception e) {
                        return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
                    }
                })
                .orElseGet(() -> ResponseEntity.ok(Map.of(
                        "theme", getDefaultTheme(),
                        "sections", getDefaultSections(),
                        "isPublished", false,
                        "customCss", ""
                )));
    }

    @PostMapping
    public ResponseEntity<?> saveDesign(
            @RequestBody WebsiteDesignRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        try {
            Long tenantId = 1L;
            WebsiteDesignEntity entity = repository.findByTenantId(tenantId)
                    .orElse(new WebsiteDesignEntity());

            entity.setTenantId(tenantId);
            entity.setDesignJson(objectMapper.writeValueAsString(request.sections()));
            entity.setThemeJson(objectMapper.writeValueAsString(request.theme()));
            entity.setPublished(request.published());
            entity.setCustomCss(request.customCss());

            if (request.published() && !entity.isPublished()) {
                entity.setPublishedAt(LocalDateTime.now());
            }

            WebsiteDesignEntity saved = repository.save(entity);

            return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                    "id", saved.getId(),
                    "isPublished", saved.isPublished(),
                    "updatedAt", saved.getUpdatedAt()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/publish")
    public ResponseEntity<?> publishDesign(@AuthenticationPrincipal CustomUserDetails userDetails) {
        Long tenantId = 1L;
        return repository.findByTenantId(tenantId)
                .map(entity -> {
                    entity.setPublished(true);
                    entity.setPublishedAt(LocalDateTime.now());
                    repository.save(entity);
                    return ResponseEntity.ok(Map.of("published", true, "publishedAt", entity.getPublishedAt()));
                })
                .orElseGet(() -> ResponseEntity.status(404).body(Map.of("error", "No design found")));
    }

    private Map<String, Object> getDefaultTheme() {
        return Map.of(
                "colors", Map.of(
                        "primary", "#2563eb",
                        "secondary", "#1e40af",
                        "accent", "#10b981",
                        "background", "#ffffff",
                        "text", "#1e293b"
                ),
                "fontFamily", "Inter, sans-serif",
                "borderRadius", "12px",
                "shadowIntensity", 5
        );
    }

    private java.util.List<Map<String, Object>> getDefaultSections() {
        return java.util.List.of(
                Map.of("type", "hero", "id", "hero-1", "order", 0,
                        "content", Map.of("title", "Tu clínica dental", "subtitle", "Cuidamos tu sonrisa"),
                        "styles", Map.of()),
                Map.of("type", "services", "id", "services-1", "order", 1,
                        "content", Map.of("title", "Nuestros Servicios"),
                        "styles", Map.of()),
                Map.of("type", "contact", "id", "contact-1", "order", 2,
                        "content", Map.of("title", "Contáctanos"),
                        "styles", Map.of())
        );
    }
}
