package com.library.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;

/**
 * CORS configuration allowing the frontend to access backend APIs.
 */
@Configuration
public class CorsConfig {

    @Bean
    public CorsFilter corsFilter() {
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        CorsConfiguration config = new CorsConfiguration();
        
        // Allow all origins (restrict in production).
        // Note: addAllowedOriginPattern cannot be combined with setAllowCredentials(true).
        config.addAllowedOriginPattern("*");
        // Allow all headers.
        config.addAllowedHeader("*");
        // Allow all HTTP methods.
        config.addAllowedMethod("*");
        
        // Apply this configuration to all paths.
        source.registerCorsConfiguration("/**", config);
        
        return new CorsFilter(source);
    }
}

