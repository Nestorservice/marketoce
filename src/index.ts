import { StyleSheet, Platform } from 'react-native';

// Tailwind-inspired theme configuration for React Native
export const theme = {
  light: {
    background: '#FFFFFF', // hsl(0, 0%, 100%)
    foreground: '#0A0E27', // hsl(222.2, 84%, 4.9%)
    card: '#FFFFFF',
    cardForeground: '#0A0E27',
    popover: '#FFFFFF',
    popoverForeground: '#0A0E27',
    primary: '#1C2E5A', // hsl(222.2, 47.4%, 11.2%)
    primaryForeground: '#F5F8FF', // hsl(210, 40%, 98%)
    secondary: '#EBF1FF', // hsl(210, 40%, 96.1%)
    secondaryForeground: '#1C2E5A',
    muted: '#EBF1FF',
    mutedForeground: '#637197', // hsl(215.4, 16.3%, 46.9%)
    accent: '#EBF1FF',
    accentForeground: '#1C2E5A',
    destructive: '#F13944', // hsl(0, 84.2%, 60.2%)
    destructiveForeground: '#F5F8FF',
    border: '#DDE4F3', // hsl(214.3, 31.8%, 91.4%)
    input: '#DDE4F3',
    ring: '#0A0E27',
    radius: 8, // 0.5rem
    sidebarBackground: '#F7F7F7', // hsl(0, 0%, 98%)
    sidebarForeground: '#3B3F5A', // hsl(240, 5.3%, 26.1%)
    sidebarPrimary: '#2F334D', // hsl(240, 5.9%, 10%)
    sidebarPrimaryForeground: '#F7F7F7', // hsl(0, 0%, 98%)
    sidebarAccent: '#ECEEFA', // hsl(240, 4.8%, 95.9%)
    sidebarAccentForeground: '#2F334D',
    sidebarBorder: '#DDE2EB', // hsl(220, 13%, 91%)
    sidebarRing: '#4A8FFF', // hsl(217.2, 91.2%, 59.8%)
  },
  dark: {
    background: '#0A0E27', // hsl(222.2, 84%, 4.9%)
    foreground: '#F5F8FF', // hsl(210, 40%, 98%)
    card: '#0A0E27',
    cardForeground: '#F5F8FF',
    popover: '#0A0E27',
    popoverForeground: '#F5F8FF',
    primary: '#F5F8FF',
    primaryForeground: '#1C2E5A', // hsl(222.2, 47.4%, 11.2%)
    secondary: '#2B3247', // hsl(217.2, 32.6%, 17.5%)
    secondaryForeground: '#F5F8FF',
    muted: '#2B3247',
    mutedForeground: '#8B93B5', // hsl(215, 20.2%, 65.1%)
    accent: '#2B3247',
    accentForeground: '#F5F8FF',
    destructive: '#962727', // hsl(0, 62.8%, 30.6%)
    destructiveForeground: '#F5F8FF',
    border: '#2B3247',
    input: '#2B3247',
    ring: '#A4B0ED', // hsl(212.7, 26.8%, 83.9%)
    sidebarBackground: '#2F334D', // hsl(240, 5.9%, 10%)
    sidebarForeground: '#ECEEFA', // hsl(240, 4.8%, 95.9%)
    sidebarPrimary: '#2B6CB0', // hsl(224.3, 76.3%, 48%)
    sidebarPrimaryForeground: '#FFFFFF', // hsl(0, 0%, 100%)
    sidebarAccent: '#2B2F42', // hsl(240, 3.7%, 15.9%)
    sidebarAccentForeground: '#ECEEFA',
    sidebarBorder: '#2B2F42',
    sidebarRing: '#4A8FFF', // hsl(217.2, 91.2%, 59.8%)
  },
};

// Base styles inspired by Tailwind's base layer
export const tailwindStyles = StyleSheet.create({
  base: {
    // Apply border-border to all elements
    borderColor: theme.light.border,
    // Body styles
    backgroundColor: theme.light.background,
    color: theme.light.foreground,
  },
  dark: {
    borderColor: theme.dark.border,
    backgroundColor: theme.dark.background,
    color: theme.dark.foreground,
  },
});

// Utility function to apply theme based on mode
export const getThemeStyles = (isDarkMode: boolean = false) => {
  return isDarkMode ? theme.dark : theme.light;
};

// Note: React Native does not support Tailwind CSS directly, so this is a simulated configuration
// using StyleSheet to mimic Tailwind's theming approach. To use Tailwind-like utilities in React Native,
// consider libraries like 'tailwind-rn' or 'nativewind'.

// Example usage with tailwind-rn or nativewind:
// 1. Install nativewind: `npm install nativewind`
// 2. Configure babel.config.js:
//    module.exports = {
//      plugins: ['nativewind/babel'],
//    };
// 3. Use Tailwind classes in components:
//    <View className="bg-background text-foreground p-4 rounded-lg">
//      <Text className="text-primary font-bold">Hello, NativeWind!</Text>
//    </View>

// For this implementation, you can use the theme object directly:
// import { theme, getThemeStyles } from './tailwindConfig';
// const styles = StyleSheet.create({
//   container: {
//     backgroundColor: getThemeStyles(isDarkMode).background,
//     color: getThemeStyles(isDarkMode).foreground,
//     borderRadius: getThemeStyles(isDarkMode).radius,
//   },
// });

// To handle dark mode, use React Native's Appearance API:
// import { Appearance } from 'react-native';
// const [isDarkMode, setIsDarkMode] = useState(Appearance.getColorScheme() === 'dark');
// useEffect(() => {
//   const listener = Appearance.addChangeListener(({ colorScheme }) => {
//     setIsDarkMode(colorScheme === 'dark');
//   });
//   return () => listener.remove();
// }, []);

// Note: The @tailwind directives (@base, @components, @utilities) are not applicable in React Native.
// Instead, define styles using StyleSheet or a Tailwind-compatible library. The provided theme object
// mimics Tailwind's CSS variables for consistency across platforms.

// Font configuration (assuming Inter font is loaded via expo-font or similar)
// Ensure Inter font is included in your project and loaded properly:
// import * as Font from 'expo-font';
// Font.loadAsync({
//   'Inter-Regular': require('./assets/fonts/Inter-Regular.ttf'),
//   // ... other weights
// });