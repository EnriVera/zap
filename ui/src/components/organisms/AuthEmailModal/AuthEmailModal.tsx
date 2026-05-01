import { useState } from "react";
import { Modal } from "../Modal/Modal";
import { ZapLogo } from "../../atoms/ZapLogo/ZapLogo";
import { FormField } from "../../molecules/FormField/FormField";
import { Button } from "../../atoms/Button/Button";
import { isValidEmail } from "../../../lib/format";
import { sendVerificationCode } from "../../../lib/api";
import type { Translations } from "../../../i18n/translations";

interface AuthEmailModalProps {
  t: Translations;
  onSend: (email: string) => void;
  onClose: () => void;
}

export function AuthEmailModal({ t, onSend, onClose }: AuthEmailModalProps) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const submit = () => {
    if (!isValidEmail(email)) {
      setErr(t.invalidEmail);
      return;
    }
    // Ir al OTP inmediatamente - el email se envía en background
    onSend(email);
    // Fire & forget - no bloqueamos la UI
    sendVerificationCode({ email }).catch((e) => {
      console.error("Failed to send code:", e);
    });
  };

  return (
    <Modal onClose={onClose}>
      <div className="mb-6">
        <ZapLogo size={22} />
      </div>
      <h2 className="font-display font-bold text-[22px] mb-2 text-ink">
        {t.authTitle}
      </h2>
      <p className="text-sm text-ink-muted mb-7 leading-relaxed">{t.authSub}</p>
      <div className={err ? "mb-4" : "mb-5"}>
        <FormField
          value={email}
          onChange={(v) => {
            setEmail(v);
            setErr("");
          }}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder={t.emailPlaceholder}
          type="email"
          autoFocus
          error={err}
        />
      </div>
      <Button
        variant="primary"
        size="md"
        fullWidth
        loading={loading}
        disabled={!email}
        onClick={submit}
      >
        {loading ? t.sending : t.send}
      </Button>
    </Modal>
  );
}
