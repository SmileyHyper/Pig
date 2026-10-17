/**
 * Design tokens, synced from the web dashboard's index.css (HSL -> hex).
 * Added: cardBorder, routineActive, routineActiveBorder (used by Schedules/Activity).
 */
const colors = {
  light: {
    // Legacy aliases
    text: '#1d352c',
    tint: '#377762',

    background: '#f8f6f2',
    foreground: '#1d352c',

    card: '#fdfdfb',
    cardForeground: '#1d352c',
    cardBorder: '#e7e3da',

    primary: '#377762',
    primaryForeground: '#fdfdfb',

    secondary: '#efe9dc',
    secondaryForeground: '#27493c',

    muted: '#efece7',
    mutedForeground: '#687d75',

    accent: '#e5a52e',
    accentForeground: '#1a372c',

    destructive: '#c93b31',
    destructiveForeground: '#fdfdfb',

    border: '#e2ded5',
    input: '#d5d0c3',

    // Enabled routine card (web uses #fbee60 / #c8e6c9). Change here to tone it down.
    routineActive: '#fbee60',
    routineActiveBorder: '#c8e6c9',
  },

  // Web radius is 0.8rem ≈ 13px
  radius: 13,
};

export default colors;