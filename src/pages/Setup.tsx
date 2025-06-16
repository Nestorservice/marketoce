import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { useAuth } from '../contexts/AuthContext';

type RootStackParamList = {
  Dashboard: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const Setup: React.FC = () => {
  const { user, updateUserProfile } = useAuth();
  const navigation = useNavigation<NavigationProp>();

  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    age: '',
    gender: '',
    dietPreference: '',
    householdSize: '1',
  });

  const handleSubmit = () => {
    if (!formData.firstName || !formData.lastName || !formData.age || !formData.gender || !formData.dietPreference) {
      Toast.show({ type: 'error', text1: 'Veuillez remplir tous les champs obligatoires' });
      return;
    }

    updateUserProfile({
      firstName: formData.firstName,
      lastName: formData.lastName,
      isSetupComplete: true,
    });

    Toast.show({ type: 'success', text1: 'Configuration terminée avec succès !' });
    navigation.navigate('Dashboard');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Ionicons name="restaurant" size={32} color="#FFFFFF" />
          </View>
          <Text style={styles.title}>Configuration de votre profil</Text>
          <Text style={styles.subtitle}>
            Aidez-nous à personnaliser votre expérience SmartMeal
          </Text>
        </View>

        <View style={styles.form}>
          {/* Informations personnelles */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="people" size={20} color="#22C55E" />
              <Text style={styles.sectionTitle}>Informations personnelles</Text>
            </View>

            <View style={styles.row}>
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Prénom *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.firstName}
                  onChangeText={(text) => setFormData({ ...formData, firstName: text })}
                  placeholder="Votre prénom"
                  accessibilityLabel="Prénom"
                />
              </View>
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Nom *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.lastName}
                  onChangeText={(text) => setFormData({ ...formData, lastName: text })}
                  placeholder="Votre nom"
                  accessibilityLabel="Nom"
                />
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Âge *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.age}
                  onChangeText={(text) => setFormData({ ...formData, age: text })}
                  placeholder="Votre âge"
                  keyboardType="numeric"
                  accessibilityLabel="Âge"
                />
              </View>
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Genre *</Text>
                <Picker
                  selectedValue={formData.gender}
                  onValueChange={(value) => setFormData({ ...formData, gender: value })}
                  style={styles.picker}
                  accessibilityLabel="Genre"
                >
                  <Picker.Item label="Sélectionner votre genre" value="" />
                  <Picker.Item label="Homme" value="homme" />
                  <Picker.Item label="Femme" value="femme" />
                  <Picker.Item label="Autre" value="autre" />
                </Picker>
              </View>
            </View>
          </View>

          {/* Préférences alimentaires */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="target" size={20} color="#22C55E" />
              <Text style={styles.sectionTitle}>Préférences alimentaires</Text>
            </View>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Régime alimentaire *</Text>
              <Picker
                selectedValue={formData.dietPreference}
                onValueChange={(value) => setFormData({ ...formData, dietPreference: value })}
                style={styles.picker}
                accessibilityLabel="Régime alimentaire"
              >
                <Picker.Item label="Sélectionner votre régime" value="" />
                <Picker.Item label="Standard" value="standard" />
                <Picker.Item label="Végétarien" value="vegetarien" />
                <Picker.Item label="Halal" value="halal" />
                <Picker.Item label="Sans gluten" value="sans_gluten" />
                <Picker.Item label="Sportif" value="sportif" />
              </Picker>
            </View>
          </View>

          {/* Composition du foyer */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="restaurant" size={20} color="#22C55E" />
              <Text style={styles.sectionTitle}>Composition du foyer</Text>
            </View>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Nombre de personnes</Text>
              <Picker
                selectedValue={formData.householdSize}
                onValueChange={(value) => setFormData({ ...formData, householdSize: value })}
                style={styles.picker}
                accessibilityLabel="Nombre de personnes"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                  <Picker.Item
                    key={num}
                    label={`${num} personne${num > 1 ? 's' : ''}`}
                    value={num.toString()}
                  />
                ))}
              </Picker>
            </View>
          </View>

          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            accessibilityLabel="Terminer la configuration"
          >
            <Text style={styles.submitButtonText}>Terminer la configuration</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3FAF3',
    justifyContent: 'center',
    padding: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoContainer: {
    width: 64,
    height: 64,
    backgroundColor: '#22C55E',
    borderRadius: 9999,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 8,
  },
  form: {
    width: '100%',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginLeft: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  inputContainer: {
    flex: 1,
    marginHorizontal: 4,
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
  picker: {
    width: '100%',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: Platform.OS === 'ios' ? 0 : 8,
  },
  submitButton: {
    backgroundColor: '#22C55E',
    paddingVertical: 12,
    borderRadius: 12,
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
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default Setup;