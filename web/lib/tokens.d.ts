type Themed = { description: string; dark: string; light: string };
type Text = { description: string; family: string; size: number; line: number; weight: number; tracking: number };
type Size = { description: string; value: number };

export const tokens: {
  color: Record<string, Themed>;
  type: Record<string, Text>;
  space: Record<string, Size>;
  radius: Record<string, Size>;
};
export const dotGlyphs: Record<string, string[]>;
