package com.example.ClinicaDefinitiva.multitenant;

import jakarta.servlet.*;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Arrays;
import java.util.List;

@Component
public class TenantFilter implements Filter {

    private static final Logger logger = LoggerFactory.getLogger(TenantFilter.class);
    
    private static final List<String> PUBLIC_PATHS = Arrays.asList(
        "/api/tenant",
        "/api/auth/login",
        "/api/auth/register",
        "/h2-console"
    );

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        
        HttpServletRequest httpRequest = (HttpServletRequest) request;
        String path = httpRequest.getRequestURI();
        
        // Skip tenant resolution for public endpoints
        if (isPublicPath(path)) {
            chain.doFilter(request, response);
            return;
        }
        
        String tenantId = extractTenantId(httpRequest);
        
        if (tenantId != null && !tenantId.isEmpty()) {
            TenantContext.setTenantId(tenantId);
            logger.debug("Tenant ID establecido: {}", tenantId);
        } else {
            TenantContext.setTenantId("demo");
            logger.debug("Usando tenant por defecto: demo");
        }

        try {
            chain.doFilter(request, response);
        } finally {
            TenantContext.clear();
        }
    }

    private boolean isPublicPath(String path) {
        return PUBLIC_PATHS.stream().anyMatch(path::startsWith);
    }

    private String extractTenantId(HttpServletRequest request) {
        String tenantId = request.getHeader("X-Tenant-ID");
        
        if (tenantId == null || tenantId.isEmpty()) {
            String host = request.getServerName();
            if (host != null && host.contains(".")) {
                String subdomain = host.split("\\.")[0];
                if (!subdomain.equals("www") && !subdomain.equals("localhost")) {
                    tenantId = subdomain;
                }
            }
        }
        
        return tenantId;
    }

    @Override
    public void init(FilterConfig filterConfig) throws ServletException {
    }

    @Override
    public void destroy() {
    }
}
