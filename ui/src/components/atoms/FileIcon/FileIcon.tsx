const EXT_COLORS: Record<string, string> = {
  pdf: "#e8604c",
  zip: "#f0a500",
  rar: "#f0a500",
  jpg: "#4c9de8",
  jpeg: "#4c9de8",
  png: "#4c9de8",
  gif: "#4c9de8",
  fig: "#9b59b6",
  mp4: "#2ecc71",
  mp3: "#2ecc71",
};

const DEFAULT_COLOR = "#6b6560";
const FOLDER_COLOR = "#f0a500";

interface FileIconProps {
  name: string;
  type?: "file" | "folder";
}

export function FileIcon({ name, type = "file" }: FileIconProps) {
  // Folder icon
  if (type === "folder") {
    return (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path
          d="M2 5.5C2 4.11929 3.11929 3 4.5 3H7.5L9 5H16.5C17.8807 5 19 6.11929 19 7.5V14.5C19 15.8807 17.8807 17 16.5 17H4.5C3.11929 17 2 15.8807 2 14.5V5.5Z"
          fill={`${FOLDER_COLOR}30`}
          stroke={FOLDER_COLOR}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  // File icon
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  const color = EXT_COLORS[ext] ?? DEFAULT_COLOR;
  const label = ext.slice(0, 3).toUpperCase();

  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect
        x="2"
        y="1"
        width="9"
        height="12"
        rx="1.5"
        fill={`${color}30`}
        stroke={color}
        strokeWidth="1.2"
      />
      <path d="M8 1v4h3" stroke={color} strokeWidth="1.2" />
      <text
        x="3.5"
        y="11.5"
        fontSize="4.5"
        fontFamily="monospace"
        fontWeight="700"
        fill={color}
      >
        {label}
      </text>
    </svg>
  );
}