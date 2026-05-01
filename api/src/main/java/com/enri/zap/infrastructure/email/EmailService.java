package com.enri.zap.infrastructure.email;

import org.springframework.scheduling.annotation.Async;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

@Service
public class EmailService {

    private final JavaMailSender mailSender;
    private final String fromEmail;

    public EmailService(
            JavaMailSender mailSender,
            @Value("${app.email.from:}") String fromEmail) {
        this.mailSender = mailSender;
        this.fromEmail = fromEmail != null && !fromEmail.isBlank() ? fromEmail : "noreply@zap.com";
    }

    public void sendVerificationCode(String toEmail, String code) {
        String subject = "Your sign-in code — Zap";
        String html = buildOtpEmail(code);
        sendEmail(toEmail, subject, html);
    }

    @Async
    public void sendEmail(String to, String subject, String html) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(html, true);
            mailSender.send(message);
        } catch (MessagingException e) {
            throw new RuntimeException("Failed to send email", e);
        }
    }

    private String buildOtpEmail(String code) {
        return """
            <!DOCTYPE html>
            <html lang="en">
            <head>
              <meta charset="UTF-8"/>
              <meta name="viewport" content="width=device-width,initial-scale=1.0"/>
            </head>
            <body style="margin:0;padding:0;background:#F5F0EB;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
              <table width="100%%" cellpadding="0" cellspacing="0" style="background:#F5F0EB;padding:40px 16px;">
                <tr>
                  <td align="center">
                    <table width="480" cellpadding="0" cellspacing="0" style="max-width:480px;width:100%%;background:#FFFFFF;border-radius:16px;overflow:hidden;box-shadow:0 2px 16px rgba(28,25,23,0.08);">

                      <!-- Logo -->
                      <tr>
                        <td style="padding:32px 40px 0 40px;">
                          <span style="font-family:'Arial Black',Arial,sans-serif;font-size:26px;font-weight:900;color:#1C1917;letter-spacing:-0.5px;line-height:1;">
                            zap<span style="color:#E8922A;">.</span>
                          </span>
                        </td>
                      </tr>

                      <!-- Title -->
                      <tr>
                        <td style="padding:24px 40px 0 40px;">
                          <h1 style="margin:0;font-size:22px;font-weight:700;color:#1C1917;letter-spacing:-0.3px;">
                            Sign in to Zap
                          </h1>
                        </td>
                      </tr>

                      <!-- Subtitle -->
                      <tr>
                        <td style="padding:8px 40px 0 40px;">
                          <p style="margin:0;font-size:15px;color:#6B6560;line-height:1.6;">
                            You requested to sign in to <strong style="color:#1C1917;">Zap</strong>. Your one-time code is:
                          </p>
                        </td>
                      </tr>

                      <!-- Code box -->
                      <tr>
                        <td style="padding:24px 40px;">
                          <div style="background:#F5F0EB;border-radius:10px;padding:22px 16px;text-align:center;">
                            <span style="font-family:'Courier New',Courier,monospace;font-size:34px;font-weight:700;color:#1C1917;letter-spacing:8px;">
                              %s
                            </span>
                          </div>
                        </td>
                      </tr>

                      <!-- Expiry -->
                      <tr>
                        <td style="padding:0 40px 20px 40px;">
                          <p style="margin:0;font-size:14px;font-weight:600;color:#1C1917;">
                            This code expires in 10 minutes.
                          </p>
                        </td>
                      </tr>

                      <!-- Divider -->
                      <tr>
                        <td style="padding:0 40px;">
                          <div style="border-top:1px solid #EAE6E1;"></div>
                        </td>
                      </tr>

                      <!-- Disclaimer -->
                      <tr>
                        <td style="padding:20px 40px 36px 40px;">
                          <p style="margin:0;font-size:13px;color:#8A8480;line-height:1.6;">
                            If you didn't request to sign in to <strong style="color:#6B6560;">Zap</strong>, you can safely ignore this email. Someone else might have typed your email address by mistake.
                          </p>
                        </td>
                      </tr>

                    </table>
                  </td>
                </tr>
              </table>
            </body>
            </html>
            """.formatted(code);
    }
}
