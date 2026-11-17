import React from "react";

export interface GlyphProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  className?: string;
}

/**
 * 1. ShieldGlyph: Derived directly from the official Kavach logo silhouette.
 * Solid left barrier + horizontal slats on right. 24x24 grid, 1.5px stroke.
 */
export const ShieldGlyph: React.FC<GlyphProps> = ({ size = 24, className = "", ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    {...props}
  >
    {/* Left solid half */}
    <path
      d="M11.25 3.5H5C4.44772 3.5 4 3.94772 4 4.5V11.5C4 16.5 8 19.8 11.25 21V3.5Z"
      fill="currentColor"
    />
    {/* Right horizontal slats sharing outer shield curvature */}
    <path d="M12.75 3.5H19C19.5523 3.5 20 3.94772 20 4.5V5.5H12.75V3.5Z" fill="currentColor" />
    <path d="M12.75 7.5H20V9.5H12.75V7.5Z" fill="currentColor" />
    <path d="M12.75 11.5H20C19.8 12.8 19.4 14 18.7 15H12.75V11.5Z" fill="currentColor" />
    <path d="M12.75 16.5H17.5C16.3 18.2 14.6 19.6 12.75 20.6V16.5Z" fill="currentColor" />
  </svg>
);

/**
 * 2. ScanGlyph: Diagnostic optical scanner sweep reticle on 24x24 grid.
 */
export const ScanGlyph: React.FC<GlyphProps> = ({ size = 24, className = "", ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    {...props}
  >
    <path d="M4 8V5C4 4.44772 4.44772 4 5 4H8" />
    <path d="M16 4H19C19.5523 4 20 4.44772 20 5V8" />
    <path d="M4 16V19C4 19.5523 4.44772 20 5 20H8" />
    <path d="M16 20H19C19.5523 20 20 19.5523 20 19V16" />
    {/* Center sweep indicator */}
    <line x1="3" y1="12" x2="21" y2="12" />
    <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
  </svg>
);

/**
 * 3. WarRoomGlyph: Tactical command node / hexagon simulator matrix.
 */
export const WarRoomGlyph: React.FC<GlyphProps> = ({ size = 24, className = "", ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    {...props}
  >
    <path d="M12 2.5L20.5 7.4V16.6L12 21.5L3.5 16.6V7.4L12 2.5Z" />
    <circle cx="12" cy="12" r="3" />
    <line x1="12" y1="2.5" x2="12" y2="9" />
    <line x1="12" y1="15" x2="12" y2="21.5" />
    <line x1="3.5" y1="16.6" x2="9.5" y2="13.5" />
    <line x1="20.5" y1="7.4" x2="14.5" y2="10.5" />
  </svg>
);

/**
 * 4. LessonGlyph: Structured technical playbook on 24x24 grid.
 */
export const LessonGlyph: React.FC<GlyphProps> = ({ size = 24, className = "", ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    {...props}
  >
    <rect x="4" y="3.5" width="16" height="17" rx="2" />
    <line x1="8" y1="8" x2="16" y2="8" />
    <line x1="8" y1="12" x2="14" y2="12" />
    <line x1="8" y1="16" x2="11" y2="16" />
    <path d="M16 15L17.5 16.5L20 14" />
  </svg>
);

/**
 * 5. LinkCheckGlyph: Hyperlink analysis node with shield verification mark.
 */
export const LinkCheckGlyph: React.FC<GlyphProps> = ({ size = 24, className = "", ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    {...props}
  >
    <path d="M10 13C10.45 13.57 11.03 14.03 11.7 14.34C12.38 14.65 13.12 14.79 13.88 14.77C14.63 14.75 15.37 14.55 16.03 14.2C16.68 13.84 17.24 13.33 17.65 12.71L19.65 9.71C20.37 8.63 20.58 7.31 20.23 6.07C19.87 4.83 18.99 3.82 17.81 3.29C16.63 2.76 15.28 2.77 14.11 3.32C12.94 3.87 12.06 4.9 11.7 6.15L11.45 7" />
    <path d="M14 11C13.55 10.43 12.97 9.97 12.3 9.66C11.62 9.35 10.88 9.21 10.12 9.23C9.37 9.25 8.63 9.45 7.97 9.8C7.32 10.16 6.76 10.67 6.35 11.29L4.35 14.29C3.63 15.37 3.42 16.69 3.77 17.93C4.13 19.17 5.01 20.18 6.19 20.71C7.37 21.24 8.72 21.23 9.89 20.68C11.06 20.13 11.94 19.1 12.3 17.85L12.55 17" />
  </svg>
);

/**
 * 6. ChipGlyph: On-device semiconductor processor with pins.
 */
export const ChipGlyph: React.FC<GlyphProps> = ({ size = 24, className = "", ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    {...props}
  >
    <rect x="5.5" y="5.5" width="13" height="13" rx="2" />
    <rect x="9" y="9" width="6" height="6" fill="currentColor" stroke="none" />
    {/* Pins */}
    <line x1="9" y1="2" x2="9" y2="5.5" />
    <line x1="15" y1="2" x2="15" y2="5.5" />
    <line x1="9" y1="18.5" x2="9" y2="22" />
    <line x1="15" y1="18.5" x2="15" y2="22" />
    <line x1="2" y1="9" x2="5.5" y2="9" />
    <line x1="2" y1="15" x2="5.5" y2="15" />
    <line x1="18.5" y1="9" x2="22" y2="9" />
    <line x1="18.5" y1="15" x2="22" y2="15" />
  </svg>
);

/**
 * 7. CloudGlyph: Cloud inference remote uplink symbol.
 */
export const CloudGlyph: React.FC<GlyphProps> = ({ size = 24, className = "", ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    {...props}
  >
    <path d="M6.5 19C4.01 19 2 16.99 2 14.5C2 12.18 3.76 10.28 6.04 10.03C6.63 6.64 9.56 4 13.09 4C17.06 4 20.31 7.03 20.59 10.98C21.99 11.83 22.91 13.34 22.91 15.06C22.91 17.51 20.93 19.5 18.5 19.5H6.5" />
    <line x1="12" y1="13" x2="12" y2="18" />
    <polyline points="9.5 15.5 12 13 14.5 15.5" />
  </svg>
);
