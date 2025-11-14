package com.library.service;

import com.library.dto.LoginRequest;
import com.library.dto.LoginResponse;
import com.library.dto.RegisterRequest;
import com.library.dto.UserRequest;
import com.library.dto.UserResponse;
import com.library.entity.User;
import com.library.mapper.UserMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;

import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class UserService {

    private static final Set<String> SUPPORTED_ROLES = Set.of("ADMIN", "LIBRARIAN", "USER");
    private static final Set<String> ADMIN_MANAGEABLE_ROLES = Set.of("LIBRARIAN", "USER");

    @Autowired
    private UserMapper userMapper;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private com.library.security.JwtTokenProvider jwtTokenProvider;

    public LoginResponse login(LoginRequest request) {
        if (request == null || !StringUtils.hasText(request.getEmail()) || !StringUtils.hasText(request.getPassword()) || !StringUtils.hasText(request.getRole())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Missing required parameters.");
        }
        String normalizedRole = normalizeRole(request.getRole());
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        User user = userMapper.findByEmailAndRole(email, normalizedRole);
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found.");
        }
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Incorrect password.");
        }
        String token = jwtTokenProvider.generateToken(user.getEmail(), user.getRole());
        return new LoginResponse(toResponse(user), token);
    }

    public UserResponse register(RegisterRequest request) {
        if (request == null || !StringUtils.hasText(request.getName()) || !StringUtils.hasText(request.getEmail()) || !StringUtils.hasText(request.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Missing required parameters.");
        }
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        ensureEmailNotExists(email);
        User user = new User();
        user.setName(request.getName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole("USER");
        userMapper.insert(user);
        return toResponse(userMapper.findById(user.getId()));
    }

    public List<UserResponse> findAll() {
        return userMapper.findAll().stream().map(this::toResponse).collect(Collectors.toList());
    }

    public List<UserResponse> findByRole(String role) {
        String normalizedRole = normalizeRole(role);
        return userMapper.findByRole(normalizedRole).stream().map(this::toResponse).collect(Collectors.toList());
    }

    public UserResponse createUser(UserRequest request) {
        validateAdminOperationRequest(request);
        String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
        ensureEmailNotExists(email);

        User user = new User();
        user.setName(request.getName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(normalizeRole(request.getRole()));
        userMapper.insert(user);
        return toResponse(userMapper.findById(user.getId()));
    }

    public UserResponse updateUser(Integer id, UserRequest request) {
        if (id == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "User ID is required.");
        }
        User existing = userMapper.findById(id);
        if (existing == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found.");
        }
        if ("ADMIN".equalsIgnoreCase(existing.getRole())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "System administrators cannot be modified through this endpoint.");
        }
        if (request == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Request body must not be null.");
        }
        if (StringUtils.hasText(request.getEmail())) {
            String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
            User duplicated = userMapper.findByEmail(email);
            if (duplicated != null && !duplicated.getId().equals(id)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Email address already in use.");
            }
            existing.setEmail(email);
        }
        if (StringUtils.hasText(request.getName())) {
            existing.setName(request.getName().trim());
        }
        if (StringUtils.hasText(request.getPassword())) {
            existing.setPassword(passwordEncoder.encode(request.getPassword()));
        }
        if (StringUtils.hasText(request.getRole())) {
            String normalizedRole = normalizeRole(request.getRole());
            if (!ADMIN_MANAGEABLE_ROLES.contains(normalizedRole)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Role change is not permitted.");
            }
            existing.setRole(normalizedRole);
        }
        userMapper.update(existing);
        return toResponse(userMapper.findById(id));
    }

    public void deleteUser(Integer id) {
        if (id == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "User ID is required.");
        }
        User existing = userMapper.findById(id);
        if (existing == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found.");
        }
        if ("ADMIN".equalsIgnoreCase(existing.getRole())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "System administrators cannot be deleted.");
        }
        userMapper.deleteById(id);
    }

    private void validateAdminOperationRequest(UserRequest request) {
        if (request == null || !StringUtils.hasText(request.getName()) || !StringUtils.hasText(request.getEmail())
                || !StringUtils.hasText(request.getPassword()) || !StringUtils.hasText(request.getRole())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Missing required parameters.");
        }
        String normalizedRole = normalizeRole(request.getRole());
        if (!ADMIN_MANAGEABLE_ROLES.contains(normalizedRole)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only librarian or reader roles can be created.");
        }
    }

    private void ensureEmailNotExists(String email) {
        User byEmail = userMapper.findByEmail(email);
        if (byEmail != null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email address already in use.");
        }
    }

    private String normalizeRole(String role) {
        if (!StringUtils.hasText(role)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Role must not be empty.");
        }
        String normalized = role.trim().toUpperCase(Locale.ROOT);
        if (!SUPPORTED_ROLES.contains(normalized)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported role: " + role);
        }
        return normalized;
    }

    private UserResponse toResponse(User user) {
        if (user == null) {
            return null;
        }
        return new UserResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }

    public List<String> listSupportedRoles() {
        return Arrays.asList("ADMIN", "LIBRARIAN", "USER");
    }
}
