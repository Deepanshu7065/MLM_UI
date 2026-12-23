import { themeColors as base, type ThemeMode } from "./themeConfig"

/**
 * Logo colours (black + amber) in the same shape as themeConfig, for the cleaning
 * pages. Payment, ticket and chat screens still use themeConfig.
 */
export const themeColors: typeof base = {
    ...base,
    primary: { light: "#8f5400", dark: "#ffb627" },
    primaryHover: { light: "#6f4100", dark: "#ffc858" },
    background: { light: "#ffffff", dark: "#14110e" },
    backgroundSecondary: { light: "#f4f4f2", dark: "#1c1814" },
    card: { light: "#ffffff", dark: "#211c17" },
    cardHover: { light: "#f4f4f2", dark: "#2b251e" },
    text: { light: "#16120d", dark: "#f6f3ee" },
    textSecondary: { light: "#57534c", dark: "#b9b2a7" },
    textMuted: { light: "#6f6a61", dark: "#9a9287" },
    border: { light: "#dfddd8", dark: "#38312a" },
    borderHover: { light: "#c9c5bd", dark: "#4a4138" },
    header: { light: "#ffffff", dark: "#16120d" },
    headerBorder: { light: "#dfddd8", dark: "#38312a" },
    navLink: { light: "#3d3830", dark: "#d8d2c8" },
}

export const getThemeColor = (theme: ThemeMode, key: keyof typeof base): string => {
    const color = themeColors[key] as { light?: string; dark?: string }
    return (theme === "dark" ? color.dark : color.light) ?? ""
}
