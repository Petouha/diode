/** What a dot looks like. What it means is up to the screen. */
export type DotTone = "lit" | "dim" | "signal" | "unlit";
export type IconName =
  | "plus" | "minus" | "close" | "check" | "backspace" | "chevron-left" | "chevron-right"
  | "arrow-up" | "arrow-right" | "home" | "undo" | "restart" | "settings" | "box"
  | "play" | "pause" | "previous" | "next" | "chart" | "edit" | "repeat" | "chevron-down" | "chevron-up" | "menu";

export function allocateDots(parts: [DotTone, number][], total: number, count?: number): DotTone[];
/** Returns a function that hides it. */
export function toast(message: string, options?: { action?: string; onAction?: () => void; seconds?: number }): () => void;
export function monthDays(year: number, month: number, start?: number): string[];
export function columnDots(share: number, dots?: number): number;
export function closeOnPull(dialog: HTMLDialogElement): void;
export function closeOnBackdrop(dialog: HTMLDialogElement): void;
export const iconNames: IconName[];

export class DiodeDots extends HTMLElement { text: string; label: string }
export class DiodeGrid extends HTMLElement { total: number; unlit: number; signal: number; dim: number; label: string }
export class DiodeMeter extends HTMLElement { progress: number }
export class DiodeDial extends HTMLElement { value: number; total: number; figure: string; text: string; label: string }
export class DiodeColumn extends HTMLElement { share: number; label: string; caption: string; over: boolean }
export class DiodeFit extends HTMLElement { text: string }
/** Fires `change`, a `CustomEvent<{ value: string }>`. Days are written “2026-12-22”. */
export class DiodeCalendar extends HTMLElement { value: string; month: string; marks: string; shades: string; min: string; max: string; start: string; previous: string; next: string; marked: string }
export class DiodeCurve extends HTMLElement { values: string; min: number; max: number; rows: number; now: boolean; label: string }
/** Fires `tick`, a `CustomEvent<{ left: number }>`, and `end`. */
export class DiodeCountdown extends HTMLElement { total: number; left: number; running: boolean; label: string }
export class DiodeSlider extends HTMLElement { draw(): void }
export class DiodeStepper extends HTMLElement { draw(): void }
/** Fires `change`, a `CustomEvent<{ index: number }>`. */
export class DiodeTabs extends HTMLElement { index: number }
export class DiodeValue extends HTMLElement { text: string }
export class DiodeSteps extends HTMLElement { index: number }
export class DiodeIcon extends HTMLElement { name: string; still: boolean; play(): void }
declare global {
  interface HTMLElementTagNameMap {
    "diode-dots": DiodeDots;
    "diode-grid": DiodeGrid;
    "diode-meter": DiodeMeter;
    "diode-dial": DiodeDial;
    "diode-column": DiodeColumn;
    "diode-fit": DiodeFit;
    "diode-calendar": DiodeCalendar;
    "diode-curve": DiodeCurve;
    "diode-countdown": DiodeCountdown;
    "diode-slider": DiodeSlider;
    "diode-stepper": DiodeStepper;
    "diode-tabs": DiodeTabs;
    "diode-value": DiodeValue;
    "diode-steps": DiodeSteps;
    "diode-icon": DiodeIcon;
  }
}
