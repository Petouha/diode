export type AmountKey = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "decimal" | "erase";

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

/** Fires `input`, a `CustomEvent<{ value: string; cents: number }>`. */
export class DiodeKeypad extends HTMLElement { value: string; erase: string; decimal: string }

declare global {
  interface HTMLElementTagNameMap {
    "diode-keypad": DiodeKeypad;
  }
}
