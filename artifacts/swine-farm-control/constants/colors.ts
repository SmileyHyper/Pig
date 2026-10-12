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
    text: '#1c352e',
    tint: '#36765d',

    // Core surfaces
    background: '#f7f5ef',
    foreground: '#1c352e',

    // Cards / elevated surfaces
    card: '#fcfbf7',
    cardForeground: '#1c352e',

    // Primary action color (buttons, links, active states)
    primary: '#36765d',
    primaryForeground: '#ffffff',

    // Secondary / less-emphasis interactive surfaces
    secondary: '#f0eadc',
    secondaryForeground: '#2b4b3c',

    // Muted / subdued elements (dividers, timestamps, placeholders)
    muted: '#eeebe2',
    mutedForeground: '#697973',

    // Accent highlights (badges, selected items, focus rings)
    accent: '#dfa83f',
    accentForeground: '#263e32',

    // Destructive actions (delete, error states)
    destructive: '#c94c3e',
    destructiveForeground: '#ffffff',

    // Borders and input outlines
    border: '#e2ddd0',
    input: '#d8d2c4',
  },

  // Border radius (in px). Sync from the sibling web artifact's --radius
  // CSS variable. This value applies to cards, buttons, inputs, and modals.
  radius: 8,
};

export default colors;
