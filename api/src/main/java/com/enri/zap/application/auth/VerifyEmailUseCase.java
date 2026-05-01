package com.enri.zap.application.auth;

import com.enri.zap.application.auth.dto.VerifyCodeRequest;
import com.enri.zap.domain.auth.entity.User;
import com.enri.zap.domain.auth.repository.UserRepository;
import com.enri.zap.domain.auth.valueobject.Email;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class VerifyEmailUseCase {

    private final UserRepository userRepository;
    private final JwtService jwtService;

    public VerifyEmailUseCase(UserRepository userRepository, JwtService jwtService) {
        this.userRepository = userRepository;
        this.jwtService = jwtService;
    }

    public VerifyResponse execute(VerifyCodeRequest request) {
        // Validate email
        Email email = new Email(request.email());

        // Find user
        User user = userRepository.findByEmail(email.value())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

// If already verified, still verify with the new code for re-authentication

        // Verify code
        if (!user.isVerificationCodeValid(request.code())) {
            throw new IllegalArgumentException("Invalid or expired code");
        }

        // Mark as verified
        user.markEmailVerified();
        userRepository.save(user);

        // Generate token
        String token = jwtService.generateToken(user.getId(), user.getEmail());

        return new VerifyResponse(token, user.getEmail());
    }

    public record VerifyResponse(String token, String email) {}
}