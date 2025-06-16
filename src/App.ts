import { StyleSheet, Platform } from 'react-native';

export const appStyles = StyleSheet.create({
  root: {
    maxWidth: 1280,
    marginHorizontal: 'auto',
    padding: 32,
    alignItems: 'center',
  },
  logo: {
    height: 96, // 6em (assuming 1em = 16px)
    padding: 24, // 1.5em
    // will-change is not needed in React Native
    // transition is handled via Animated API if needed
  },
  logoHover: {
    // Drop-shadow is approximated with shadow properties
    ...Platform.select({
      ios: {
        shadowColor: '#646cff',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.66,
        shadowRadius: 32,
      },
      android: {
        elevation: 8,
        shadowColor: '#646cff',
      },
    }),
  },
  logoReactHover: {
    ...Platform.select({
      ios: {
        shadowColor: '#61dafb',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.66,
        shadowRadius: 32,
      },
      android: {
        elevation: 8,
        shadowColor: '#61dafb',
      },
    }),
  },
  card: {
    padding: 32, // 2em
  },
  readTheDocs: {
    color: '#888',
  },
});

// Note: The logo-spin animation is not included in the StyleSheet as animations in React Native
// are typically handled using the Animated API. Here's how you could implement the logo-spin:

// import { Animated, Easing } from 'react-native';
// const spinValue = new Animated.Value(0);

// Animated.loop(
//   Animated.timing(spinValue, {
//     toValue: 1,
//     duration: 20000,
//     easing: Easing.linear,
//     useNativeDriver: true,
//   })
// ).start();

// const spin = spinValue.interpolate({
//   inputRange: [0, 1],
//   outputRange: ['0deg', '360deg'],
// });

// Usage in component:
// <Animated.View style={[appStyles.logo, { transform: [{ rotate: spin }] }]} />

// For the media query (prefers-reduced-motion), you can use AccessibilityInfo in React Native:
// import { AccessibilityInfo } from 'react-native';
// const [reduceMotion, setReduceMotion] = useState(false);
// useEffect(() => {
//   AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
// }, []);

// Conditionally apply animation based on reduceMotion state