import { useState, useEffect } from "react";
import { Modal } from "../Modal/Modal";
import { ZapLogo } from "../../atoms/ZapLogo/ZapLogo";
import { OTPInput } from "../../molecules/OTPInput/OTPInput";
import { Button } from "../../atoms/Button/Button";
import { verifyEmail, sendVerificationCode } from "../../../lib/api";
import type { Translations } from "../../../i18n/translations";

const RESEND_COOLDOWN_SEC = 60;

interface AuthOTPModalProps {
  t: Translations;
  email: string;
  onVerify: (email: string, token: string) => void;
  onBack: () => void;
}

export function AuthOTPModal({ t, email, onVerify, onBack }: AuthOTPModalProps) {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resentOk, setResentOk] = useState(false);
  const [countdown, setCountdown] = useState(RESEND_COOLDOWN_SEC);
  const [err, setErr] = useState("");

  // Countdown timer
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const submit = async () => {
    if (code.length !== 6) {
      setErr(t.otpEnterSix);
      return;
    }
    setLoading(true);
    try {
      const { token } = await verifyEmail({ email, code });
      setLoading(false);
      onVerify(email, token);
    } catch (e) {
      setLoading(false);
      setErr((e as Error).message);
    }
  };

  const resend = () => {
    if (countdown > 0) return;
    // Feedback inmediato con check
    setResentOk(true);
    setCountdown(RESEND_COOLDOWN_SEC);
    // Después de 2s ocultar el check
    setTimeout(() => setResentOk(false), 2000);
    // Fire & forget - el backend reutiliza el código existente
    sendVerificationCode({ email }).catch((e) => {
      console.error("Failed to resend code:", e);
    });
  };

  const canResend = countdown === 0;

  return (
    <Modal>
      <div className="mb-6">
        <ZapLogo size={22} />
      </div>
      <h2 className="font-display font-bold text-[22px] mb-2 text-ink">
        {t.otpTitle}
      </h2>
      <p className="text-sm text-ink-muted mb-7 leading-relaxed">
        {t.otpSub(email)}
      </p>

      <OTPInput
        value={code}
        onChange={(v) => {
          setCode(v);
          setErr("");
        }}
      />

      {err && <p className="text-xs text-danger mt-2">{err}</p>}

      <div className="mt-6">
        <Button
          variant="primary"
          size="md"
          fullWidth
          loading={loading}
          disabled={code.length < 6}
          onClick={submit}
        >
          {loading ? t.verifying : t.verify}
        </Button>
      </div>

      <div className="flex justify-between mt-4">
        <button
          onClick={onBack}
          className="bg-transparent border-none text-sm text-ink-muted hover:text-ink transition-colors duration-150 font-body cursor-pointer p-0"
        >
          {t.back}
        </button>
        <button
          onClick={resend}
          disabled={!canResend}
          className={`bg-transparent border-none text-sm transition-colors duration-150 font-body cursor-pointer p-0 ${
            resentOk
              ? "text-success"
              : canResend
                ? "text-ink-muted hover:text-ink"
                : "text-ink-faint cursor-not-allowed"
          }`}
        >
          {resentOk ? t.resendSent : canResend ? t.resend : `Resend in ${countdown}s`}
        </button>
      </div>
    </Modal>
  );
}
