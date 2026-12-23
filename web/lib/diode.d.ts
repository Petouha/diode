/** What a dot looks like. What it means is up to the screen. */
export type DotTone = "lit" | "dim" | "signal" | "unlit";
export type IconName =
  | "plus" | "minus" | "close" | "check" | "backspace" | "chevron-left" | "chevron-right"
  | "arrow-up" | "arrow-right" | "home" | "undo" | "restart" | "settings" | "box"
  | "play" | "pause" | "previous" | "next";

export function allocateDots(parts: [DotTone, number][], total: number, count?: number): DotTone[];
export function closeOnBackdrop(dialog: HTMLDialogElement): void;
export const iconNames: IconName[];

export class DiodeDots extends HTMLElement { text: string; label: string }
export class DiodeGrid extends HTMLElement { total: number; unlit: number; signal: number; dim: number; label: string }
export class DiodeMeter extends HTMLElement { progress: number }
export class DiodeDial extends HTMLElement { value: number; total: number; figure: string; text: string; label: string }
export class DiodeIcon extends HTMLElement { name: string }
declare global {
  interface HTMLElementTagNameMap {
    "diode-dots": DiodeDots;
    "diode-grid": DiodeGrid;
    "diode-meter": DiodeMeter;
    "diode-dial": DiodeDial;
    "diode-icon": DiodeIcon;
  }
}
