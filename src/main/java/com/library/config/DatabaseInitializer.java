package com.library.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.Statement;

/**
 * Database initializer that manually executes schema.sql and data.sql.
 */
@Component
public class DatabaseInitializer implements CommandLineRunner {

    @Autowired(required = false)
    private DataSource dataSource;

    @Autowired(required = false)
    private JdbcTemplate jdbcTemplate;

    @Override
    public void run(String... args) throws Exception {
        if (dataSource == null) {
            System.out.println("⚠️  DataSource is not configured. Skipping database initialization.");
            System.out.println("⚠️  Ensure MySQL is running and the database settings in application.yml are correct.");
            return;
        }
        
        try (Connection connection = dataSource.getConnection()) {
            // Attempt to create the database if it does not exist.
            try (Statement statement = connection.createStatement()) {
                statement.executeUpdate("CREATE DATABASE IF NOT EXISTS library_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
                System.out.println("✅ Database 'library_db' is ready.");
            } catch (Exception e) {
                // Ignore errors if the database already exists
                System.out.println("ℹ️  Database 'library_db' already exists or could not be created: " + e.getMessage());
            }

            // Switch to the library_db schema
            connection.setCatalog("library_db");

            // Check whether tables already exist
            try (Statement statement = connection.createStatement()) {
                statement.executeQuery("SELECT 1 FROM books LIMIT 1");
                System.out.println("✅ Tables already exist. Skipping initialization.");
                return;
            } catch (Exception ignored) {
                // Table not found, continue initialization
            }

            System.out.println("📚 Starting database initialization...");

            // Execute schema.sql
            ClassPathResource schemaResource = new ClassPathResource("schema.sql");
            ResourceDatabasePopulator schemaPopulator = new ResourceDatabasePopulator(schemaResource);
            schemaPopulator.execute(dataSource);
            System.out.println("✅ Database tables created successfully.");

            // Execute data.sql
            ClassPathResource dataResource = new ClassPathResource("data.sql");
            ResourceDatabasePopulator dataPopulator = new ResourceDatabasePopulator(dataResource);
            dataPopulator.execute(dataSource);
            System.out.println("✅ Seed data inserted successfully.");
            System.out.println("✅ Database initialization complete.");
        } catch (Exception e) {
            System.err.println("❌ Database initialization failed: " + e.getMessage());
            System.err.println("💡 Please verify:");
            System.err.println("   1. The MySQL service is running (service name: MySQL80).");
            System.err.println("   2. Credentials in application.yml are correct (default root/1234).");
            System.err.println("   3. MySQL is listening on localhost:3306.");
            System.err.println("   4. The password property matches your MySQL root password.");
            // Do not rethrow. Allow the application to continue starting.
        }
    }
}

