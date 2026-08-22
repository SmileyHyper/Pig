/**
 * Semantic design tokens for the mobile app.
 *
 * These tokens mirror the naming conventions used in web artifacts (index.css)
 * so that multi-artifact projects share a cohesive visual identity.
 *
 * Replace the placeholder values below with values that match the project's
 * brand. If a sibling web artifact exists, read its index.css and convert the
 * HSL values to hex so both artifacts use the same palette.
 *
 * To add dark mode, add a `dark` key with the same token names.
 * The useColors() hook will automatically pick it up.
 */

const colors = {
  light: {
    // Legacy aliases (kept for backward compatibility)
    text: '#20332a',
    tint: '#246b4b',

    // Core surfaces
    background: '#f5f7f1',
    foreground: '#20332a',

    // Cards / elevated surfaces
    card: '#ffffff',
    cardForeground: '#20332a',

    // Primary action color (buttons, links, active states)
    primary: '#246b4b',
    primaryForeground: '#ffffff',

    // Secondary / less-emphasis interactive surfaces
    secondary: '#e8eee5',
    secondaryForeground: '#246b4b',

    // Muted / subdued elements (dividers, timestamps, placeholders)
    muted: '#edf1e9',
    mutedForeground: '#718078',

    // Accent highlights (badges, selected items, focus rings)
    accent: '#f4b942',
    accentForeground: '#513c0d',

    // Destructive actions (delete, error states)
    destructive: '#c95745',
    destructiveForeground: '#ffffff',

    // Borders and input outlines
    border: '#dce5db',
    input: '#dce5db',
  },

  // Border radius (in px). Sync from the sibling web artifact's --radius
  // CSS variable. This value applies to cards, buttons, inputs, and modals.
  radius: 8,
};

export default colors;
