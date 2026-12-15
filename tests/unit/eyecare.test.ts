// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import {
  EYE_CARE_MODES,
  eyeCareFilter,
  isEyeCareMode,
  isPhotoLayer,
  resolveLayerFilter,
} from "../../src/eyecare";

describe("eyecare", () => {
  it("exposes the five eye-care modes in order", () => {
    expect(EYE_CARE_MODES.map((m) => m.id)).toEqual([
      "off",
      "paper",
      "muted",
      "soft-dark",
      "night-blue",
    ]);
    expect(EYE_CARE_MODES.map((m) => m.label)).toEqual([
      "原色",
      "暖紙",
      "霧灰",
      "柔暗",
      "夜藍",
    ]);
  });

  it("validates eye-care mode identifiers", () => {
    for (const m of EYE_CARE_MODES) {
      expect(isEyeCareMode(m.id)).toBe(true);
    }
    expect(isEyeCareMode("invalid")).toBe(false);
    expect(isEyeCareMode(null)).toBe(false);
    expect(isEyeCareMode(123)).toBe(false);
  });

  it("identifies aerial / orthophoto layers so they are not inverted", () => {
    expect(isPhotoLayer("PHOTO2")).toBe(true);
    expect(isPhotoLayer("PHOTO_MIX")).toBe(true);
    expect(isPhotoLayer("TOPO05KPHOTO_115")).toBe(true);
    expect(isPhotoLayer("Asrs_20251004_1")).toBe(true);

    expect(isPhotoLayer("EMAP5")).toBe(false);
    expect(isPhotoLayer("TOWN")).toBe(false);
    expect(isPhotoLayer("CITY")).toBe(false);
  });

  it("computes CSS filters per mode and dims photo layers without inverting", () => {
    expect(eyeCareFilter("EMAP5", "off")).toBe("");
    expect(eyeCareFilter("PHOTO2", "off")).toBe("");

    expect(eyeCareFilter("EMAP5", "paper")).toContain("sepia");
    expect(eyeCareFilter("EMAP5", "muted")).toContain("saturate");
    expect(eyeCareFilter("EMAP5", "soft-dark")).toContain("invert");
    expect(eyeCareFilter("EMAP5", "night-blue")).toContain("invert");
    expect(eyeCareFilter("EMAP5", "night-blue")).not.toBe(
      eyeCareFilter("EMAP5", "soft-dark"),
    );

    for (const mode of ["paper", "muted", "soft-dark", "night-blue"] as const) {
      const f = eyeCareFilter("PHOTO2", mode);
      expect(f).toContain("brightness");
      expect(f).not.toContain("invert");
      expect(f).not.toContain("sepia");
    }
  });

  it("preserves explicit custom tint color over eye-care filter", () => {
    if (typeof globalThis.CSS === "undefined") {
      (globalThis as unknown as { CSS: { escape: (s: string) => string } }).CSS = {
        escape: (s: string) => s,
      };
    }
    const tinted = resolveLayerFilter("TOWN", "#ff3b30", "night-blue");
    expect(tinted).toBe("url(#nlsc-tint-TOWN)");

    const untinted = resolveLayerFilter("TOWN", null, "night-blue");
    expect(untinted).toBe(eyeCareFilter("TOWN", "night-blue"));
  });
});
