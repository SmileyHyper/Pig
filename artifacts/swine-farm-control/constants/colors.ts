/**
 * Design tokens, synced from the web dashboard's index.css (HSL -> hex).
 * Added: cardBorder, routineActive, routineActiveBorder (used by Schedules/Activity).
 */
const colors = {
  light: {
    // Legacy aliases
    text: '#1d352c',
    tint: '#377762',

    background: '#f4f0e5',
    foreground: '#24372e',

    card: '#fffdf6',
    cardForeground: '#24372e',
    cardBorder: '#e7e1d3',

    primary: '#173d30',
    primaryForeground: '#fffdf6',

    secondary: '#e7eee5',
    secondaryForeground: '#285541',

    muted: '#e9e4d9',
    mutedForeground: '#788078',

    accent: '#c4a45b',
    accentForeground: '#24372e',

    destructive: '#c93b31',
    destructiveForeground: '#fdfdfb',

    border: '#e7e1d3',
    input: '#d5d0c3',

    // Enabled routine card (web uses #fbee60 / #c8e6c9). Change here to tone it down.
    routineActive: '#fbee60',
    routineActiveBorder: '#c8e6c9',
  },

  // Web radius is 0.8rem ≈ 13px
  radius: 13,
};

export default colors;
