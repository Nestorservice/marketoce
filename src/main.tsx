import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

// Register the app for React Native
AppRegistry.registerComponent(appName, () => App);

// Note: The original code used React DOM for web rendering. In React Native, we use AppRegistry
// instead of createRoot to register the main component.

// The index.css import is omitted as React Native uses StyleSheet or libraries like nativewind
// for styling. Ensure styles are defined in App.tsx or related style files (e.g., globalStyles.ts).

// If you need to support web alongside mobile, consider using react-native-web and maintaining
// separate entry points or conditional rendering:
// import { Platform } from 'react-native';
// if (Platform.OS === 'web') {
//   import { createRoot } from 'react-dom/client';
//   import './index.css';
//   createRoot(document.getElementById('root')!).render(<App />);
// } else {
//   AppRegistry.registerComponent(appName, () => App);
// }

// Ensure app.json exists in your project root with the correct app name:
// {
//   "name": "YourAppName",
//   "displayName": "Your App Display Name"
// }