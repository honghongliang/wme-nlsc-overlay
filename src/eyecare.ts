import { filterForColor } from "./tint";

export type EyeCareMode = "off" | "paper" | "muted" | "soft-dark" | "night-blue";

export interface EyeCareModeDef {
  readonly id: EyeCareMode;
  readonly label: string;
  readonly description: string;
}

export const EYE_CARE_MODES: readonly EyeCareModeDef[] = [
  { id: "off", label: "原色", description: "國土測繪中心原始圖磚配色" },
  { id: "paper", label: "暖紙", description: "柔和米紙色，降低白底刺眼藍光" },
  { id: "muted", label: "霧灰", description: "低彩度霧灰，避免與 WME 彩色道路撞色" },
  { id: "soft-dark", label: "柔暗", description: "深炭灰底色，保留水系藍與綠地色相" },
  { id: "night-blue", label: "夜藍", description: "冷調深石板藍，與 WME 暖色道路高對比互補" },
];

const VALID_MODES = new Set<string>(EYE_CARE_MODES.map((m) => m.id));

export function isEyeCareMode(value: unknown): value is EyeCareMode {
  return typeof value === "string" && VALID_MODES.has(value);
}

/**
 * Aerial / orthophoto layers (`PHOTO*`, `TOPO*PHOTO*`, `Asrs_*`) are real-world
 * imagery: dim gently instead of applying sepia or luminance inversion.
 */
export function isPhotoLayer(code: string): boolean {
  return /PHOTO/i.test(code) || /^Asrs_/i.test(code);
}

export function eyeCareFilter(code: string, mode: EyeCareMode): string {
  if (mode === "off") return "";
  if (isPhotoLayer(code)) {
    switch (mode) {
      case "paper":
        return "brightness(0.84) contrast(1.04)";
      case "muted":
        return "brightness(0.82) contrast(1.05)";
      case "soft-dark":
        return "brightness(0.80) contrast(1.05)";
      case "night-blue":
        return "brightness(0.78) contrast(1.06)";
    }
  }
  switch (mode) {
    case "paper":
      return "brightness(0.90) contrast(1.03) sepia(24%) saturate(0.75)";
    case "muted":
      return "brightness(0.82) contrast(1.08) saturate(0.25)";
    case "soft-dark":
      return "invert(88%) hue-rotate(180deg) brightness(0.96) contrast(1.08) saturate(0.55)";
    case "night-blue":
      return "invert(88%) hue-rotate(195deg) brightness(0.94) contrast(1.08) saturate(0.45)";
  }
}

/**
 * Resolve the effective CSS `filter` for a layer `<div>`:
 * - If the user explicitly assigned a custom tint color (`#RRGGBB`), preserve
 *   that SVG color-matrix tint without inverting or desaturating it.
 * - Otherwise apply the global eye-care filter for `mode`.
 */
export function resolveLayerFilter(
  code: string,
  color: string | null,
  mode: EyeCareMode,
): string {
  const tint = filterForColor(code, color);
  if (tint) return tint;
  return eyeCareFilter(code, mode);
}
