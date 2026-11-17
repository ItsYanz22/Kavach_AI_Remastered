import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Chip } from "@/components/ui/chip";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@/components/ui/tooltip";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Logo } from "@/components/kavach/Logo";
import {
  ShieldGlyph,
  ScanGlyph,
  WarRoomGlyph,
  LessonGlyph,
  LinkCheckGlyph,
  ChipGlyph,
  CloudGlyph,
} from "@/design/icons";

export const DesignSystemPage: React.FC = () => {
  const [switchState, setSwitchState] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  const tokens = [
    { name: "--ink-0", hex: "#07090C", role: "Page background", text: "text-text-1" },
    { name: "--ink-1", hex: "#0D1117", role: "Raised card surface", text: "text-text-1" },
    { name: "--ink-2", hex: "#131A22", role: "Overlay, inputs, elevated", text: "text-text-1" },
    { name: "--line", hex: "#1C2530", role: "1px border & hairlines", text: "text-text-1" },
    { name: "--line-strong", hex: "#516882", role: "High-contrast control border (>=3:1)", text: "text-text-1" },
    { name: "--line-active", hex: "#2A3849", role: "Hover border highlight", text: "text-text-1" },
    { name: "--text-1", hex: "#E8EDF2", role: "Primary text", text: "text-ink-0" },
    { name: "--text-2", hex: "#9AA6B2", role: "Secondary labels", text: "text-ink-0" },
    { name: "--text-3", hex: "#7A889B", role: "Captions (passes WCAG AA)", text: "text-ink-0" },
    { name: "--signal", hex: "#50D8DF", role: "Brand accent & ON-DEVICE", text: "text-ink-0" },
    { name: "--safe", hex: "#4ADE80", role: "Verdict: Safe", text: "text-ink-0" },
    { name: "--warn", hex: "#F5B544", role: "Verdict: Suspicious", text: "text-ink-0" },
    { name: "--threat", hex: "#FF5D5D", role: "Verdict: Threat / Danger", text: "text-ink-0" },
    { name: "--cloud", hex: "#A99BFF", role: "CLOUD inference badge", text: "text-ink-0" },
  ];

  const typeScale = [
    { size: 56, label: "56px (Hero Title)", weight: 600, tracking: "-0.02em" },
    { size: 40, label: "40px (Display Heading)", weight: 600, tracking: "-0.02em" },
    { size: 28, label: "28px (Page Heading)", weight: 600, tracking: "-0.02em" },
    { size: 20, label: "20px (Section Title)", weight: 600, tracking: "-0.02em" },
    { size: 16, label: "16px (Body Text)", weight: 400, tracking: "normal" },
    { size: 14, label: "14px (UI Controls / Secondary)", weight: 500, tracking: "normal" },
    { size: 12, label: "12px (Mono Machine Voice)", weight: 500, tracking: "+0.08em", isMono: true },
  ];

  const glyphs = [
    { name: "ShieldGlyph", component: ShieldGlyph },
    { name: "ScanGlyph", component: ScanGlyph },
    { name: "WarRoomGlyph", component: WarRoomGlyph },
    { name: "LessonGlyph", component: LessonGlyph },
    { name: "LinkCheckGlyph", component: LinkCheckGlyph },
    { name: "ChipGlyph", component: ChipGlyph },
    { name: "CloudGlyph", component: CloudGlyph },
  ];

  const logoSizes = [1024, 220, 112, 64, 32, 16];

  return (
    <div className="min-h-screen bg-ink-0 text-text-1 px-6 py-12 max-w-[1120px] mx-auto space-y-16">
      {/* Header */}
      <div className="border-b border-line pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Logo variant="lockup" size={32} showSubtitle />
          <p className="text-text-2 text-sm mt-2 font-mono">
            DESIGN_SYSTEM_SPEC // QUIET_ARMOR_INSTRUMENT
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Chip variant="signal" dot dotColor="signal">DEV_PREVIEW</Chip>
          <Chip variant="default">WCAG_AA_VERIFIED</Chip>
        </div>
      </div>

      {/* 1. Brand Tokens */}
      <section className="space-y-6">
        <div>
          <h2 className="text-20 font-semibold">1. Colour Tokens</h2>
          <p className="text-text-2 text-sm">Quiet Armor palette: 13 semantic tokens mapped to hairlines and instrument surfaces.</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {tokens.map((t) => (
            <div key={t.name} className="p-4 rounded-card border border-line bg-ink-1 space-y-2">
              <div
                className="h-12 rounded-control border border-line flex items-center justify-center font-mono text-xs font-semibold"
                style={{ backgroundColor: t.hex }}
              >
                <span className={t.text}>{t.hex}</span>
              </div>
              <div className="font-mono text-xs text-text-1 font-semibold">{t.name}</div>
              <div className="text-xs text-text-3 leading-tight">{t.role}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Typography Scale */}
      <section className="space-y-6">
        <div>
          <h2 className="text-20 font-semibold">2. Typography Scale</h2>
          <p className="text-text-2 text-sm">Self-hosted IBM Plex Sans (Headings/UI) & IBM Plex Mono (Machine Voice). Offline-ready.</p>
        </div>
        <div className="rounded-card border border-line bg-ink-1 p-6 space-y-6">
          {typeScale.map((ts) => (
            <div key={ts.size} className="flex flex-col md:flex-row md:items-baseline justify-between border-b border-line/60 pb-4 last:border-b-0 gap-2">
              <span className="font-mono text-xs text-text-3 w-48 shrink-0">{ts.label}</span>
              <span
                className={ts.isMono ? "font-mono uppercase text-signal" : "font-sans text-text-1"}
                style={{
                  fontSize: `${ts.size}px`,
                  fontWeight: ts.weight,
                  letterSpacing: ts.tracking,
                  lineHeight: 1.2,
                }}
              >
                {ts.isMono ? "ON_DEVICE_VERDICT: SAFE // 0.042s" : "Kavach Cyber Armor"}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Custom SVG Glyphs */}
      <section className="space-y-6">
        <div>
          <h2 className="text-20 font-semibold">3. Custom SVG Glyph Set (24px Grid)</h2>
          <p className="text-text-2 text-sm">Seven custom SVG icons sharing geometry with the brand logo silhouette.</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-4">
          {glyphs.map((g) => {
            const Comp = g.component;
            return (
              <div key={g.name} className="p-4 rounded-card border border-line bg-ink-1 flex flex-col items-center gap-3">
                <div className="p-3 rounded-control bg-ink-2 text-signal border border-line">
                  <Comp size={24} />
                </div>
                <span className="font-mono text-xs text-text-2 text-center">{g.name}</span>
                <div className="flex gap-2 text-text-3">
                  <Comp size={16} />
                  <Comp size={20} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Restyled UI Primitives */}
      <section className="space-y-6">
        <div>
          <h2 className="text-20 font-semibold">4. Primitives Restyled to Quiet Armor</h2>
          <p className="text-text-2 text-sm">Zero box shadows, 1px hairlines, 6px controls, 10px cards, 999px chips, visible focus rings.</p>
        </div>

        {/* Buttons */}
        <div className="p-6 rounded-card border border-line bg-ink-1 space-y-4">
          <div className="font-mono text-xs text-text-3 uppercase">Buttons (Default, Hover, Loading, Disabled)</div>
          <div className="flex flex-wrap gap-4 items-center">
            <Button variant="primary">Primary Action</Button>
            <Button variant="quiet">Quiet Button</Button>
            <Button variant="danger">Threat Action</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="primary" loading>Submit</Button>
            <Button variant="primary" disabled>Disabled</Button>
            <Button variant="quiet" size="sm">Small 32px</Button>
            <Button variant="primary" size="lg">Large 48px</Button>
          </div>
        </div>

        {/* Badges & Chips */}
        <div className="p-6 rounded-card border border-line bg-ink-1 space-y-4">
          <div className="font-mono text-xs text-text-3 uppercase">Badges & Status Chips</div>
          <div className="flex flex-wrap gap-3 items-center">
            <Badge variant="signal">ON-DEVICE</Badge>
            <Badge variant="cloud">CLOUD MODE</Badge>
            <Badge variant="safe">SAFE (0/100)</Badge>
            <Badge variant="warn">SUSPICIOUS (58/100)</Badge>
            <Badge variant="threat">SCAM DETECTED</Badge>
            <Badge variant="outline">OFFLINE</Badge>
          </div>
          <div className="flex flex-wrap gap-3 items-center pt-2">
            <Chip variant="signal" dot dotColor="signal">READY</Chip>
            <Chip variant="safe" dot dotColor="safe">PROTECTED</Chip>
            <Chip variant="threat" dot dotColor="threat">ACTIVE THREAT</Chip>
            <Chip variant="cloud" dot dotColor="cloud">CLOUD UPLINK</Chip>
            <Chip variant="default" dot dotColor="text-3">STANDBY</Chip>
          </div>
        </div>

        {/* Inputs & Textareas */}
        <div className="p-6 rounded-card border border-line bg-ink-1 space-y-4">
          <div className="font-mono text-xs text-text-3 uppercase">Inputs & Controls</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-mono text-text-2">INPUT_FIELD</label>
              <Input placeholder="Enter message or indicator..." />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-mono text-text-2">DISABLED_FIELD</label>
              <Input disabled value="Protected system parameter" />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-mono text-text-2">ANALYSIS_TEXTAREA</label>
            <Textarea placeholder="Paste suspicious SMS, email, or communication transcript for on-device forensic analysis..." />
          </div>
        </div>

        {/* Tabs, Progress, Switch, Tooltip, Dialog, Toast */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-card border border-line bg-ink-1 space-y-4">
            <div className="font-mono text-xs text-text-3 uppercase">Tabs & Progress</div>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="w-full">
                <TabsTrigger value="overview" className="flex-1">OVERVIEW</TabsTrigger>
                <TabsTrigger value="forensics" className="flex-1">FORENSICS</TabsTrigger>
                <TabsTrigger value="defense" className="flex-1">DEFENSE</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="space-y-3 pt-2">
              <div className="flex justify-between text-xs font-mono text-text-3">
                <span>DOWNLOAD_PROGRESS</span>
                <span className="text-signal">68%</span>
              </div>
              <Progress value={68} />
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="text-sm text-text-2 font-mono">REDUCE_EFFECTS_MODE</span>
              <Switch checked={switchState} onCheckedChange={setSwitchState} />
            </div>
          </div>

          <div className="p-6 rounded-card border border-line bg-ink-1 space-y-4">
            <div className="font-mono text-xs text-text-3 uppercase">Dialog & Notifications</div>
            <div className="flex flex-wrap gap-4 items-center">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="quiet">Open Consent Dialog</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Cloud Deep Analysis Consent</DialogTitle>
                    <DialogDescription>
                      Review the redacted version of your message below before transmitting to the cloud. All phone numbers and personal identifiers have been masked locally.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="p-3 rounded-control bg-ink-2 border border-line font-mono text-xs text-text-2">
                    URGENT: Your account ending in [REDACTED_CARD] has been flagged. Call [REDACTED_PHONE].
                  </div>
                  <DialogFooter>
                    <Button variant="quiet">Cancel</Button>
                    <Button variant="primary">Confirm & Transmit</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Button
                variant="secondary"
                onClick={() => toast("On-device model initialized successfully.", {
                  description: "Gemini Nano ready for offline inference.",
                })}
              >
                Trigger Sonner Toast
              </Button>
            </div>

            <div className="pt-2">
              <div className="font-mono text-xs text-text-3 uppercase mb-2">Skeleton Loading</div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Brand Logo at All Required Sizes */}
      <section className="space-y-6">
        <div>
          <h2 className="text-20 font-semibold">5. Logo Scale & Background Check</h2>
          <p className="text-text-2 text-sm">The official mark evaluated at 1024, 220, 112, 64, 32, and 16 px across `--ink-0` and `--ink-1`.</p>
        </div>

        {/* On --ink-0 (Page background) */}
        <div className="p-6 rounded-card border border-line bg-ink-0 space-y-4">
          <div className="font-mono text-xs text-signal uppercase tracking-wider">On Surface: --ink-0 (#07090C)</div>
          <div className="flex flex-wrap items-end gap-6">
            {logoSizes.map((sz) => (
              <div key={`ink0-${sz}`} className="flex flex-col items-center gap-2">
                <div className="border border-line/40 p-2 rounded-control flex items-center justify-center bg-ink-0">
                  <Logo variant="mark" size={Math.min(sz, 180)} />
                </div>
                <span className="font-mono text-[10px] text-text-3">{sz}px</span>
              </div>
            ))}
          </div>
        </div>

        {/* On --ink-1 (Raised card) */}
        <div className="p-6 rounded-card border border-line bg-ink-1 space-y-4">
          <div className="font-mono text-xs text-signal uppercase tracking-wider">On Surface: --ink-1 (#0D1117)</div>
          <div className="flex flex-wrap items-end gap-6">
            {logoSizes.map((sz) => (
              <div key={`ink1-${sz}`} className="flex flex-col items-center gap-2">
                <div className="border border-line/60 p-2 rounded-control flex items-center justify-center bg-ink-1">
                  <Logo variant="mark" size={Math.min(sz, 180)} />
                </div>
                <span className="font-mono text-[10px] text-text-3">{sz}px</span>
              </div>
            ))}
          </div>
        </div>

        {/* Favicon Assets as Rendered */}
        <div className="p-6 rounded-card border border-line bg-ink-1 space-y-4">
          <div className="font-mono text-xs text-text-3 uppercase">Favicon & PWA Icons Generated in public/</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
            <div className="p-3 border border-line rounded-control bg-ink-2 flex flex-col items-center gap-2">
              <img src="/favicon-32.png" alt="favicon-32" width={32} height={32} />
              <span className="font-mono text-[10px] text-text-3">favicon-32.png</span>
            </div>
            <div className="p-3 border border-line rounded-control bg-ink-2 flex flex-col items-center gap-2">
              <img src="/apple-touch-icon.png" alt="apple-touch-icon" width={48} height={48} />
              <span className="font-mono text-[10px] text-text-3">apple-touch (180)</span>
            </div>
            <div className="p-3 border border-line rounded-control bg-ink-2 flex flex-col items-center gap-2">
              <img src="/icon-192.png" alt="icon-192" width={48} height={48} />
              <span className="font-mono text-[10px] text-text-3">icon-192.png</span>
            </div>
            <div className="p-3 border border-line rounded-control bg-ink-2 flex flex-col items-center gap-2">
              <img src="/icon-maskable-512.png" alt="icon-maskable" width={48} height={48} />
              <span className="font-mono text-[10px] text-text-3">maskable-512</span>
            </div>
            <div className="col-span-2 p-3 border border-line rounded-control bg-ink-2 flex flex-col items-center gap-2">
              <img src="/og-image.png" alt="og-image" className="w-full h-auto rounded-[4px] border border-line" />
              <span className="font-mono text-[10px] text-text-3">og-image.png (1200x630)</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default DesignSystemPage;
