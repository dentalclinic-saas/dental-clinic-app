package com.example.ClinicaDefinitiva.util;

import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
public class DataChecker implements CommandLineRunner {

    private final JdbcTemplate jdbcTemplate;

    public DataChecker(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(String... args) {
        try {
            System.out.println("=== DATA CHECKER ===");
            Integer tenantCount = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM tenant", Integer.class);
            System.out.println("Tenants: " + tenantCount);

            Integer userCount = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM usuario_identidad", Integer.class);
            System.out.println("Users: " + userCount);

            Integer rolCount = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM rol", Integer.class);
            System.out.println("Roles: " + rolCount);

            Integer asignCount = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM asignacion_rol_usuario", Integer.class);
            System.out.println("Role assignments: " + asignCount);

            if (userCount > 0) {
                String email = jdbcTemplate.queryForObject("SELECT correo_electronico FROM usuario_identidad WHERE id = 1", String.class);
                System.out.println("User email: " + email);
            }

            System.out.println("====================");
        } catch (Exception e) {
            System.err.println("Data check error: " + e.getMessage());
            e.printStackTrace();
        }
    }
}
