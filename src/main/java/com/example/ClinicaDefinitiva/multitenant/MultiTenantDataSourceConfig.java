package com.example.ClinicaDefinitiva.multitenant;

import com.zaxxer.hikari.HikariDataSource;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.jdbc.DataSourceBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.context.annotation.Profile;

import javax.sql.DataSource;
import java.util.HashMap;
import java.util.Map;

@Profile("!dev")
@Configuration
public class MultiTenantDataSourceConfig {

    @Bean
    @ConfigurationProperties(prefix = "spring.datasource")
    public DataSource defaultDataSource() {
        return DataSourceBuilder.create().type(HikariDataSource.class).build();
    }

    @Bean
    @Primary
    public DataSource multiTenantDataSource() {
        Map<Object, Object> targetDataSources = new HashMap<>();
        
        targetDataSources.put("default", defaultDataSource());
        
        TenantAwareRoutingDataSource routingDataSource = new TenantAwareRoutingDataSource();
        routingDataSource.setDefaultTargetDataSource(defaultDataSource());
        routingDataSource.setTargetDataSources(targetDataSources);
        
        return routingDataSource;
    }

    @Bean
    public TenantDataSourceRegistry tenantDataSourceRegistry() {
        TenantAwareRoutingDataSource routing = new TenantAwareRoutingDataSource();
        return new TenantDataSourceRegistry(routing);
    }
}
