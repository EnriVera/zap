package com.enri.zap.application.auth;

import com.enri.zap.application.auth.dto.SendCodeRequest;
import com.enri.zap.domain.auth.entity.User;
import com.enri.zap.domain.auth.repository.UserRepository;
import com.enri.zap.domain.auth.valueobject.Email;
import com.enri.zap.infrastructure.email.EmailService;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.UUID;
import java.util.Random;

@Service
public class SendVerificationCodeUseCase {

    private final UserRepository userRepository;
    private final EmailService emailService;
    private static final long CODE_EXPIRATION_MINUTES = 10;

    public SendVerificationCodeUseCase(UserRepository userRepository, EmailService emailService) {
        this.userRepository = userRepository;
        this.emailService = emailService;
    }

    public SendCodeResponse execute(SendCodeRequest request) {
        // Validate email
        Email email = new Email(request.email());

        // Find or create user
        User user = userRepository.findByEmail(email.value())
                .orElseGet(() -> new User(UUID.randomUUID(), email.value()));

        // Reuse existing valid code if available
        String code;
        if (user.getVerificationCode() != null &&
            user.getVerificationCodeExpiresAt() != null &&
            Instant.now().isBefore(user.getVerificationCodeExpiresAt())) {
            // Reuse existing code
            code = user.getVerificationCode();
            // Extend expiration
            Instant expiresAt = Instant.now().plusSeconds(CODE_EXPIRATION_MINUTES * 60);
            user.setVerificationCode(code, expiresAt);
        } else {
            // Generate new code
            code = generateCode();
            Instant expiresAt = Instant.now().plusSeconds(CODE_EXPIRATION_MINUTES * 60);
            user.setVerificationCode(code, expiresAt);
        }

        // Save (create or update)
        userRepository.save(user);

        // Send email
        emailService.sendVerificationCode(email.value(), code);

        return new SendCodeResponse("Verification code sent");
    }

    private String generateCode() {
        Random random = new Random();
        int code = 100000 + random.nextInt(900000);
        return String.valueOf(code);
    }

    public record SendCodeResponse(String message) {}
}