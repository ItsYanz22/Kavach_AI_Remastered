/**
 * Kavach AI Remastered - Single-Family Icon Glyphs (Quiet Armor)
 * Wraps @phosphor-icons/react on a unified 24px coordinate system.
 * BANS: Emoji as icons, mixed icon families, lucide-react.
 */

import React from "react";
import {
  ShieldCheck,
  Warning,
  WarningOctagon,
  CheckCircle,
  Cpu,
  Cloud,
  Lock,
  TerminalWindow,
  Scan,
  Link,
  BookOpen,
  ChartLine,
  Gear,
  ArrowRight,
  Sparkle,
  Copy,
  Info,
} from "@phosphor-icons/react";

interface GlyphProps {
  size?: number;
  className?: string;
  weight?: "regular" | "bold" | "fill" | "duotone" | "thin" | "light";
}

export function ShieldGlyph({ size = 20, className = "", weight = "regular" }: GlyphProps) {
  return <ShieldCheck size={size} className={className} weight={weight} />;
}

export function WarningGlyph({ size = 20, className = "", weight = "regular" }: GlyphProps) {
  return <Warning size={size} className={className} weight={weight} />;
}

export function AlertGlyph({ size = 20, className = "", weight = "regular" }: GlyphProps) {
  return <WarningOctagon size={size} className={className} weight={weight} />;
}

export function CheckGlyph({ size = 20, className = "", weight = "regular" }: GlyphProps) {
  return <CheckCircle size={size} className={className} weight={weight} />;
}

export function CpuGlyph({ size = 20, className = "", weight = "regular" }: GlyphProps) {
  return <Cpu size={size} className={className} weight={weight} />;
}

export function CloudGlyph({ size = 20, className = "", weight = "regular" }: GlyphProps) {
  return <Cloud size={size} className={className} weight={weight} />;
}

export function LockGlyph({ size = 20, className = "", weight = "regular" }: GlyphProps) {
  return <Lock size={size} className={className} weight={weight} />;
}

export function TerminalGlyph({ size = 20, className = "", weight = "regular" }: GlyphProps) {
  return <TerminalWindow size={size} className={className} weight={weight} />;
}

export function ScanGlyph({ size = 20, className = "", weight = "regular" }: GlyphProps) {
  return <Scan size={size} className={className} weight={weight} />;
}

export function LinkGlyph({ size = 20, className = "", weight = "regular" }: GlyphProps) {
  return <Link size={size} className={className} weight={weight} />;
}

export function BookGlyph({ size = 20, className = "", weight = "regular" }: GlyphProps) {
  return <BookOpen size={size} className={className} weight={weight} />;
}

export function ChartGlyph({ size = 20, className = "", weight = "regular" }: GlyphProps) {
  return <ChartLine size={size} className={className} weight={weight} />;
}

export function GearGlyph({ size = 20, className = "", weight = "regular" }: GlyphProps) {
  return <Gear size={size} className={className} weight={weight} />;
}

export function ArrowRightGlyph({ size = 20, className = "", weight = "regular" }: GlyphProps) {
  return <ArrowRight size={size} className={className} weight={weight} />;
}

export function SparkleGlyph({ size = 20, className = "", weight = "regular" }: GlyphProps) {
  return <Sparkle size={size} className={className} weight={weight} />;
}

export function CopyGlyph({ size = 20, className = "", weight = "regular" }: GlyphProps) {
  return <Copy size={size} className={className} weight={weight} />;
}

export function InfoGlyph({ size = 20, className = "", weight = "regular" }: GlyphProps) {
  return <Info size={size} className={className} weight={weight} />;
}
