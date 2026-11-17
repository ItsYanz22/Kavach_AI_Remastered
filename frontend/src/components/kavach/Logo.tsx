import React from "react";

export interface LogoProps {
  variant?: "mark" | "lockup";
  size?: number;
  priority?: boolean;
  className?: string;
  showSubtitle?: boolean;
}

/**
 * Kavach AI Remastered - Primary Brand Logo Component
 * Renders the official brand mark using responsive <picture> with WebP and PNG fallback.
 * Wordmark is strictly rendered as live accessible text in IBM Plex Sans 600.
 */
export const Logo: React.FC<LogoProps> = ({
  variant = "mark",
  size = 32,
  priority = false,
  className = "",
  showSubtitle = false,
}) => {
  // Determine asset source based on target display size to optimize byte weight
  let srcBase = "/brand/kavach-mark";
  if (size <= 64) {
    srcBase = "/brand/kavach-mark-64";
  } else if (size > 512) {
    srcBase = "/brand/kavach-mark-1024";
  }

  const webpSrc = `${srcBase}.webp`;
  const pngSrc = `${srcBase}.png`;

  const markImg = (
    <picture className="inline-block shrink-0 select-none">
      <source srcSet={webpSrc} type="image/webp" />
      <source srcSet={pngSrc} type="image/png" />
      <img
        src={pngSrc}
        alt={variant === "mark" ? "Kavach AI" : ""}
        width={size}
        height={size}
        loading={priority ? "eager" : "lazy"}
        // @ts-expect-error - fetchpriority is a modern standard HTML attribute supported in React 18+ browsers
        fetchpriority={priority ? "high" : "auto"}
        className="block object-contain"
        style={{ width: `${size}px`, height: `${size}px` }}
      />
    </picture>
  );

  if (variant === "mark") {
    return <span className={`inline-flex items-center ${className}`}>{markImg}</span>;
  }

  // Calculate proportional font sizing based on mark size
  const titleFontSize = Math.max(16, Math.round(size * 0.6));
  const subFontSize = Math.max(10, Math.round(size * 0.28));

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {markImg}
      <div className="flex flex-col justify-center leading-none">
        <span
          className="font-sans font-semibold text-text-1 tracking-tight"
          style={{ fontSize: `${titleFontSize}px` }}
        >
          Kavach AI
        </span>
        {showSubtitle && (
          <span
            className="font-mono text-signal uppercase tracking-wider mt-1"
            style={{ fontSize: `${subFontSize}px` }}
          >
            REMASTERED
          </span>
        )}
      </div>
    </div>
  );
};

export default Logo;
