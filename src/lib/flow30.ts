import type { PipeSize } from '../types';

/** Verlegeabstand-Stufen (cm) wie in flow30-Auslegungen üblich (VA5/7/9/10/12/14/15/20/25). */
export const VA_STUFEN_CM = [5, 7, 9, 10, 12, 14, 15, 20, 25] as const;

/** Zielkreislänge je Rohrgröße in m (flow30/Tichelmann-Standard). */
export const ZIELKREISLAENGE_M: Record<PipeSize, number> = {
  '16x2': 90,
  '20x2': 150,
};

/** Innendurchmesser für Wasserinhalt-Berechnung (mm). */
export const INNENDURCHMESSER_MM: Record<PipeSize, number> = {
  '16x2': 12,
  '20x2': 16,
};

/** Außendurchmesser (mm) — bestimmt den minimalen Biegeradius (5× außen). */
export const AUSSENDURCHMESSER_MM: Record<PipeSize, number> = {
  '16x2': 16,
  '20x2': 20,
};

/** Minimaler Biegeradius (mm) ≈ 5× Außendurchmesser → 80 mm (16×2), 100 mm (20×2). */
export function minBendRadiusMm(pipe: PipeSize): number {
  return 5 * AUSSENDURCHMESSER_MM[pipe];
}

export const DEFAULT_VL_C = 30;
export const DEFAULT_RL_C = 26;
export const DEFAULT_SPREIZUNG_K = DEFAULT_VL_C - DEFAULT_RL_C;

/**
 * Ampel-Status für Gesamtkreislänge vs. Zielkreislänge.
 *  - grün: innerhalb ±5 m
 *  - gelb: innerhalb ±10 m
 *  - rot:  darüber hinaus
 */
export function lengthStatus(totalM: number, targetM: number): 'green' | 'yellow' | 'red' {
  const diff = Math.abs(totalM - targetM);
  if (diff <= 5) return 'green';
  if (diff <= 10) return 'yellow';
  return 'red';
}

/** Wasserinhalt einer Rohrlänge in Litern. */
export function waterVolumeL(lengthM: number, pipe: PipeSize): number {
  const d = INNENDURCHMESSER_MM[pipe] / 1000;
  const area = Math.PI * (d / 2) ** 2;
  return area * lengthM * 1000;
}
