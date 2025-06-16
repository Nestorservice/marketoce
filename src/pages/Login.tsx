import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  SafeAreaView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons'; // Alternative : react-native-vector-icons/Ionicons
import Toast from 'react-native-toast-message';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import LanguageSelector from '../components/LanguageSelector'; // À convertir séparément

// Définir les types pour la navigation
type RootStackParamList = {
  Home: undefined;
  Register: undefined;
  Setup: undefined;
  Admin: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { login, user } = useAuth();
  const { t } = useLanguage();
  const navigation = useNavigation<NavigationProp>();

  const handleSubmit = async () => {
    setLoading(true);

    try {
      console.log('Tentative de connexion avec email :', email);

      // Vérification spéciale pour admin
      if (email === 'admin@demo.com' && password === 'password') {
        Toast.show({
          type: 'success',
          text1: 'Connexion admin réussie !',
        });
        console.log('Admin identifié. Redirection vers /admin...');
        setTimeout(() => {
          navigation.replace('Admin');
        }, 100);
        return;
      }

      // Connexion normale
      await login(email, password);
      Toast.show({
        type: 'success',
        text1: 'Connexion réussie !',
      });
      console.log('Utilisateur connecté. Redirection vers /setup...');
      setTimeout(() => {
        navigation.replace('Setup');
      }, 100);
    } catch (error) {
      console.error('Erreur lors de la connexion :', error);
      Toast.show({
        type: 'error',
        text1: t('auth.loginError') || 'Erreur lors de la connexion. Veuillez vérifier vos identifiants.',
      });
      setEmail('');
      setPassword('');
      setLoading(false);
    }
  };

  // Fallback navigation si utilisateur connecté
  useEffect(() => {
    if (user && !loading) {
      const timer = setTimeout(() => {
        navigation.replace('Setup');
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [user, loading, navigation]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.languageSelector}>
        <LanguageSelector />
      </View>

      <View style={styles.formContainer}>
        {/* Header */}
        <TouchableOpacity
          onPress={() => navigation.navigate('Home')}
          style={styles.headerContainer}
        >
          <View style={styles.logoContainer}>
            <Ionicons name="restaurant" size={28} color="#FFFFFF" />
          </View>
          <Text style={styles.appName}>SmartMeal</Text>
        </TouchableOpacity>

        <Text style={styles.title}>{t('auth.loginTitle')}</Text>
        <Text style={styles.subtitle}>Bienvenue de retour ! Connectez-vous à votre compte.</Text>

        {/* Demo credentials */}
        <View style={styles.demoContainer}>
          <Text style={styles.demoTitle}>🧪 Comptes de démonstration :</Text>
          <Text style={styles.demoText}>Client : client@demo.com / password</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>{t('auth.email')}</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="votre@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              accessibilityLabel="Email"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>{t('auth.password')}</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={[styles.input, styles.passwordInput]}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                accessibilityLabel="Mot de passe"
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeIcon}
                accessibilityLabel={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              >
                <Ionicons
                  name={showPassword ? 'eye-off' : 'eye'}
                  size={24}
                  color="#6B7280"
                />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            onPress={handleSubmit}
            disabled={loading}
            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
            accessibilityLabel="Se connecter"
          >
            {loading ? (
              <>
                <ActivityIndicator size="small" color="#FFFFFF" />
                <Text style={styles.submitButtonText}>{t('common.loading')}</Text>
              </>
            ) : (
              <>
                <Ionicons name="log-in" size={20} color="#FFFFFF" />
                <Text style={styles.submitButtonText}>{t('auth.login')}</Text>
              </>
            )}
          </TouchableOpacity>

          <View style={styles.linksContainer}>
            <Text style={styles.linkText}>{t('auth.noAccount')} </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.link}>{t('auth.register')}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={() => navigation.navigate('Home')}>
            <Text style={styles.backLink}>← Retour à l'accueil</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3FAF3', // Gradient simulé
  },
  languageSelector: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 20,
    right: 20,
  },
  formContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 32,
    justifyContent: 'center',
  },
  logoContainer: {
    width: 48,
    height: 48,
    backgroundColor: '#22C55E',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  appName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#15803D',
    marginLeft: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  demoContainer: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
    borderWidth: 1,
    borderRadius: 8,
    padding: 16,
    marginBottom: 24,
  },
  demoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E40AF',
    marginBottom: 8,
  },
  demoText: {
    fontSize: 12,
    color: '#1E40AF',
  },
  form: {
    width: '100%',
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    width: '100%',
    padding: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  passwordInput: {
    flex: 1,
    paddingRight: 40, // Espace pour l'icône
  },
  eyeIcon: {
    position: 'absolute',
    right: 12,
    top: '50%',
    transform: [{ translateY: -12 }],
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#22C55E',
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginLeft: 8,
  },
  linksContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
  },
  linkText: {
    fontSize: 14,
    color: '#6B7280',
  },
 link: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '600',
    marginLeft: 4,
  },
  backLink: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 16,
  },
);

export default Login;