package com.example.ClinicaDefinitiva.multitenant;

import com.zaxxer.hikari.HikariDataSource;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.datasource.lookup.AbstractRoutingDataSource;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Profile("!dev")
@Component
public class TenantDataSourceRegistry {

    private final Map<String, DataSource> dataSources = new ConcurrentHashMap<>();
    private final AbstractRoutingDataSource routingDataSource;

    public TenantDataSourceRegistry(AbstractRoutingDataSource routingDataSource) {
        this.routingDataSource = routingDataSource;
    }

    public void registerTenantDataSource(String tenantId, DataSource dataSource) {
        dataSources.put(tenantId, dataSource);
        refreshTargetDataSources();
    }

    public void removeTenantDataSource(String tenantId) {
        DataSource removed = dataSources.remove(tenantId);
        if (removed instanceof HikariDataSource) {
            ((HikariDataSource) removed).close();
        }
        refreshTargetDataSources();
    }

    private void refreshTargetDataSources() {
        Map<Object, Object> targetDataSources = new HashMap<>(dataSources);
        ((TenantAwareRoutingDataSource) routingDataSource).setTargetDataSources(targetDataSources);
        ((TenantAwareRoutingDataSource) routingDataSource).afterPropertiesSet();
    }

    public boolean tenantExists(String tenantId) {
        return dataSources.containsKey(tenantId);
    }
}
