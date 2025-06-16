import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import { AuthProvider } from './contexts/AuthContext';
import { LanguageProvider } from './contexts/LanguageContext';
import PrivateRoute from './components/PrivateRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Setup from './pages/Setup';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import NotFound from './pages/NotFound';
import MesPlats from './pages/MesPlats';
import Programmation from './pages/Programmation';
import ListeDeCourses from './pages/ListeDeCourses';
import Marches from './pages/Marches';

// Import styles (assuming global styles are handled in a native way, e.g., via StyleSheet)
import './styles/globalStyles'; // Adjust path if using TypeScript StyleSheet

const queryClient = new QueryClient();

export type RootStackParamList = {
  Home: undefined;
  Login: undefined;
  Register: undefined;
  Setup: undefined;
  Dashboard: undefined;
  AdminDashboard: undefined;
  NotFound: undefined;
  MesPlats: undefined;
  Programmation: undefined;
  ListeDeCourses: undefined;
  Marches: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const App: React.FC = () => (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <AuthProvider>
        <NavigationContainer>
          <Stack.Navigator initialRouteName="Home" screenOptions={{ headerShown: false }}>
            {/* Public routes */}
            <Stack.Screen name="Home" component={Home} />
            <Stack.Screen name="Login" component={Login} />
            <Stack.Screen name="Register" component={Register} />

            {/* Setup route - requires auth but not completion */}
            <Stack.Screen
              name="Setup"
              component={(props) => (
                <PrivateRoute {...props} component={Setup} requiresAuth={true} requiresSetup={false} />
              )}
            />

            {/* Client routes - requires completed setup */}
            <Stack.Screen
              name="Dashboard"
              component={(props) => (
                <PrivateRoute {...props} component={Dashboard} requiresAuth={true} requiresSetup={true} />
              )}
            />
            <Stack.Screen
              name="MesPlats"
              component={(props) => (
                <PrivateRoute {...props} component={MesPlats} requiresAuth={true} requiresSetup={true} />
              )}
            />
            <Stack.Screen
              name="Programmation"
              component={(props) => (
                <PrivateRoute {...props} component={Programmation} requiresAuth={true} requiresSetup={true} />
              )}
            />
            <Stack.Screen
              name="ListeDeCourses"
              component={(props) => (
                <PrivateRoute {...props} component={ListeDeCourses} requiresAuth={true} requiresSetup={true} />
              )}
            />
            <Stack.Screen
              name="Marches"
              component={(props) => (
                <PrivateRoute {...props} component={Marches} requiresAuth={true} requiresSetup={true} />
              )}
            />

            {/* Admin routes */}
            <Stack.Screen
              name="AdminDashboard"
              component={(props) => (
                <PrivateRoute {...props} component={AdminDashboard} requiresAuth={true} requiresSetup={true} isAdmin={true} />
              )}
            />

            {/* Catch-all route */}
            <Stack.Screen name="NotFound" component={NotFound} />
          </Stack.Navigator>
          <Toast />
        </NavigationContainer>
      </AuthProvider>
    </LanguageProvider>
  </QueryClientProvider>
);

export default App;

// Note: The following web-specific components have been replaced or omitted:
// - Toaster and Sonner are replaced with react-native-toast-message for native toast notifications.
// - TooltipProvider is omitted as tooltips are not commonly used in mobile apps; consider using long-press or info icons for similar functionality.
// - BrowserRouter is replaced with NavigationContainer and createNativeStackNavigator for React Native navigation.

// Additional setup required:
// 1. Ensure react-native-toast-message is configured in your app entry point (e.g., index.js/ts):
//    import 'react-native-gesture-handler'; // If using gesture-based navigation
//    import { AppRegistry } from 'react-native';
//    import App from './App';
//    AppRegistry.registerComponent('YourAppName', () => App);

// 2. Install necessary dependencies (already in your package.json):
//    - @react-navigation/native
//    - @react-navigation/native-stack
//    - react-native-screens
//    - react-native-safe-area-context
//    - react-native-toast-message

// 3. If you need to support web-specific features (e.g., tooltips), consider using a library like react-native-web
//    and conditionally render components based on Platform.OS.

// 4. The globalStyles import assumes a TypeScript file exporting StyleSheet styles (as provided earlier).
//    Ensure the path is correct and the styles are compatible with React Native.

// 5. The PrivateRoute component should be adapted to work with React Navigation. Example implementation:
//    import { useNavigation } from '@react-navigation/native';
//    import { useAuth } from '../contexts/AuthContext';
//
//    type PrivateRouteProps = {
//      component: React.FC<any>;
//      requiresAuth: boolean;
//      requiresSetup: boolean;
//      isAdmin?: boolean;
//    };
//
//    const PrivateRoute: React.FC<PrivateRouteProps> = ({ component: Component, requiresAuth, requiresSetup, isAdmin, ...rest }) => {
//      const { user, isAdmin: checkIsAdmin } = useAuth();
//      const navigation = useNavigation();
//
//      if (requiresAuth && !user) {
//        navigation.navigate('Login');
//        return null;
//      }
//
//      if (requiresSetup && user && !user.isSetupComplete) {
//        navigation.navigate('Setup');
//        return null;
//      }
//
//      if (isAdmin && !checkIsAdmin) {
//        navigation.navigate('Dashboard');
//        return null;
//      }
//
//      return <Component {...rest} />;
//    };
//
//    export default PrivateRoute;