import { IconCopy } from "../../atoms/icons/IconCopy";
import { IconCheck } from "../../atoms/icons/IconCheck";

interface CopyLinkButtonProps {
  url: string;
  copied: boolean;
  disabled?: boolean;
  labelCopy: string;
  labelCopied: string;
  onClick: () => void;
  iconOnly?: boolean;
}

export function CopyLinkButton({
  copied,
  disabled = false,
  labelCopy,
  labelCopied,
  onClick,
  iconOnly = false,
}: CopyLinkButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center gap-1.5 rounded-lg border-none text-xs font-semibold font-body transition-all duration-150 cursor-pointer disabled:cursor-default ${
        iconOnly ? "p-2" : "px-3.5 py-1.5"
      } ${
        copied
          ? "bg-success-bg text-success-deep"
          : disabled
            ? "bg-fill text-ink-faint"
            : "bg-fill text-ink-muted hover:bg-fill-hover"
      }`}
    >
      {copied ? <IconCheck /> : <IconCopy />}
      {!iconOnly && (copied ? labelCopied : labelCopy)}
    </button>
  );
}
