package com.enri.zap.api.auth;

import com.enri.zap.application.auth.SendVerificationCodeUseCase;
import com.enri.zap.application.auth.VerifyEmailUseCase;
import com.enri.zap.application.auth.dto.SendCodeRequest;
import com.enri.zap.application.auth.dto.VerifyCodeRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Auth", description = "Authentication - Send code and verify")
public class AuthController {

    private final SendVerificationCodeUseCase sendVerificationCodeUseCase;
    private final VerifyEmailUseCase verifyEmailUseCase;

    public AuthController(SendVerificationCodeUseCase sendVerificationCodeUseCase, VerifyEmailUseCase verifyEmailUseCase) {
        this.sendVerificationCodeUseCase = sendVerificationCodeUseCase;
        this.verifyEmailUseCase = verifyEmailUseCase;
    }

    @PostMapping("/send-code")
    @Operation(summary = "Send verification code", description = "Send a verification code to the user's email")
    public ResponseEntity<?> sendCode(@RequestBody SendCodeRequest request) {
        try {
            return ResponseEntity.ok(sendVerificationCodeUseCase.execute(request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    @PostMapping("/verify")
    @Operation(summary = "Verify code", description = "Verify the code and get JWT token")
    public ResponseEntity<?> verify(@RequestBody VerifyCodeRequest request) {
        try {
            return ResponseEntity.ok(verifyEmailUseCase.execute(request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }

    public record ErrorResponse(String error) {}
}