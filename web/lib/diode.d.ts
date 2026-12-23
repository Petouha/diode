export type DotTone = "spent" | "latest" | "reserved" | "free" | "over";
export type AmountKey = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "decimal" | "erase";
export type IconName =
  | "plus" | "minus" | "close" | "check" | "backspace" | "chevron-left" | "chevron-right"
  | "arrow-up" | "arrow-right" | "home" | "undo" | "restart" | "settings" | "box";

/** `prefix` and `suffix` hold the currency symbol and its space, if any. The default writes “$1,032.30”. */
export type MoneyStyle = { prefix: string; suffix: string; group: string; decimal: string };

/** For the whole page, once, before formatting anything. */
export function setMoneyStyle(style: Partial<MoneyStyle>): void;
/** All amounts are whole cents. */
export function digits(cents: number): string;
export function format(cents: number): string;
/** Puts the currency symbol around an amount that is still being typed. */
export function withSymbol(typed: string): string;
export function parse(input: string): number | null;
export function typeAmount(current: string, key: AmountKey): string;
export function allocateDots(parts: [DotTone, number][], total: number, count?: number): DotTone[];
export function closeOnBackdrop(dialog: HTMLDialogElement): void;
export const iconNames: IconName[];

export class DiodeDots extends HTMLElement { text: string; label: string }
export class DiodeGrid extends HTMLElement { total: number; spent: number; latest: number; reserved: number; label: string }
export class DiodeMeter extends HTMLElement { used: number; limit: number }
export class DiodeDial extends HTMLElement { day: number; days: number; figure: string; text: string; label: string }
export class DiodeIcon extends HTMLElement { name: string }
/** Fires `input`, a `CustomEvent<{ value: string; cents: number }>`. */
export class DiodeKeypad extends HTMLElement { value: string; erase: string; decimal: string }

declare global {
  interface HTMLElementTagNameMap {
    "diode-dots": DiodeDots;
    "diode-grid": DiodeGrid;
    "diode-meter": DiodeMeter;
    "diode-dial": DiodeDial;
    "diode-icon": DiodeIcon;
    "diode-keypad": DiodeKeypad;
  }
}
