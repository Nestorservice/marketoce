import { StyleSheet } from 'react-native';

export const globalStyles = StyleSheet.create({
  // Colors
  colorPrimary: {
    backgroundColor: '#10b981',
  },
  colorPrimaryDark: {
    backgroundColor: '#059669',
  },
  colorSecondary: {
    backgroundColor: '#f59e0b',
  },
  colorAccent: {
    backgroundColor: '#3b82f6',
  },
  colorSuccess: {
    backgroundColor: '#22c55e',
  },
  colorWarning: {
    backgroundColor: '#fbbf24',
  },
  colorError: {
    backgroundColor: '#ef4444',
  },
  colorSurface: {
    backgroundColor: '#ffffff',
  },
  colorSurfaceAlt: {
    backgroundColor: '#f8fafc',
  },
  colorText: {
    color: '#1f2937',
  },
  colorTextMuted: {
    color: '#6b7280',
  },
  colorBorder: {
    borderColor: '#e5e7eb',
  },

  // Typography
  text: {
    fontFamily: 'Inter',
    lineHeight: 24,
  },

  // Gradients
  gradientPrimary: {
    backgroundColor: '#10b981', // Fallback for gradient
  },
  gradientSecondary: {
    backgroundColor: '#f59e0b', // Fallback for gradient
  },

  // Shadows
  shadowCustom: {
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 25,
      },
      android: {
        elevation: 5,
      },
    }),
  },

  // Animations (handled via React Native Animated or other libraries)
  // Note: Animations like fadeIn and slideUp should be implemented using Animated API
  animateFadeIn: {}, // Placeholder: Use Animated.timing for opacity
  animateSlideUp: {}, // Placeholder: Use Animated.timing for translateY

  // Glass effect
  glassEffect: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
});

// Font configuration (to be used with a font loader like expo-font)
export const fontConfig = {
  InterLight: require('path/to/Inter-Light.ttf'),
  InterRegular: require('path/to/Inter-Regular.ttf'),
  InterMedium: require('path/to/Inter-Medium.ttf'),
  InterSemiBold: require('path/to/Inter-SemiBold.ttf'),
  InterBold: require('path/to/Inter-Bold.ttf'),
};

// Note: For gradient support, use a library like react-native-linear-gradient
// Example usage with react-native-linear-gradient:
// import LinearGradient from 'react-native-linear-gradient';
// <LinearGradient colors={['#10b981', '#059669']} style={styles.gradientPrimary}>
//   {/* Content */}
// </LinearGradient>

// For animations, use React Native's Animated API
// Example for fadeIn:
// const fadeAnim = useRef(new Animated.Value(0)).current;
// useEffect(() => {
//   Animated.timing(fadeAnim, {
//     toValue: 1,
//     duration: 600,
//     easing: Easing.inOut(Easing.ease),
//     useNativeDriver: true,
//   }).start();
// }, []);
// <Animated.View style={[styles.container, { opacity: fadeAnim }]} />

// For glass effect blur, use a library like @react-native-community/blur
// Example:
// import { BlurView } from '@react-native-community/blur';
// <BlurView
//   style={styles.glassEffect}
//   blurType="light"
//   blurAmount={12}
// />