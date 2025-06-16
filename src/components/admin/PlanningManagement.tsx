import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator, // For loading state
  Platform, // For platform-specific adjustments
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import Icon from 'react-native-vector-icons/Feather'; // Using Feather icons
import { db } from './services/firebase'; // Adjust path as per your project structure
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  DocumentData,
  QuerySnapshot,
  orderBy,
  where,
} from 'firebase/firestore';

interface MealPlan {
  id: string;
  userId: string;
  userName: string;
  date: string; // YYYY-MM-DD format
  meals: {
    breakfast?: string;
    lunch?: string;
    dinner?: string;
  };
  nutritionalInfo: {
    totalCalories: number;
    totalProtein: number;
    totalCarbs: number;
    totalFat: number;
  };
  status: 'planned' | 'completed' | 'cancelled';
}

const PlanningManagement: React.FC = () => {
  const [mealPlans, setMealPlans] = useState<MealPlan[]>([]);
  // Use string format 'YYYY-MM-DD' for date input compatibility
  const [selectedWeek, setSelectedWeek] = useState(new Date().toISOString().split('T')[0]);
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [filterUser, setFilterUser] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [availableUsers, setAvailableUsers] = useState<{ id: string; name: string }[]>([]);

  // --- Fetching data from Firestore ---
  useEffect(() => {
    const fetchMealPlans = async () => {
      setLoading(true);
      try {
        const mealPlansCol = collection(db, 'mealPlans');
        let q = query(mealPlansCol, orderBy('date', 'desc'), orderBy('userName'));

        // Apply filters
        if (filterStatus) {
          q = query(q, where('status', '==', filterStatus));
        }
        if (filterUser) {
          q = query(q, where('userId', '==', filterUser));
        }

        const planSnapshot: QuerySnapshot<DocumentData> = await getDocs(q);
        const plansList = planSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as MealPlan[];
        setMealPlans(plansList);

        // Extract unique users for the filter dropdown
        const usersSet = new Set<string>();
        const usersArray: { id: string; name: string }[] = [];
        plansList.forEach(plan => {
          if (!usersSet.has(plan.userId)) {
            usersSet.add(plan.userId);
            usersArray.push({ id: plan.userId, name: plan.userName });
          }
        });
        setAvailableUsers(usersArray);

      } catch (error) {
        console.error('Error fetching meal plans: ', error);
        Alert.alert('Error', 'Error loading meal plans.'); // Replaced toast.error
      } finally {
        setLoading(false);
      }
    };

    fetchMealPlans();
  }, [filterStatus, filterUser, selectedWeek]); // Re-fetch when filters change

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return styles.badgeGreen;
      case 'planned': return styles.badgeBlue;
      case 'cancelled': return styles.badgeRed;
      default: return styles.badgeGray;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed': return 'Terminé';
      case 'planned': return 'Planifié';
      case 'cancelled': return 'Annulé';
      default: return status;
    }
  };

  // Filter plans based on the selected week (client-side for simplicity here)
  const filteredPlansByWeek = mealPlans.filter(plan => {
    const planDate = new Date(plan.date);
    const selectedDate = new Date(selectedWeek);

    // Get the start of the week for both dates (e.g., Monday as first day)
    const getStartOfWeek = (date: Date) => {
      const d = new Date(date);
      const day = d.getDay(); // 0 for Sunday, 1 for Monday
      const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust to Monday
      d.setDate(diff);
      d.setHours(0, 0, 0, 0); // Normalize to start of day
      return d;
    };

    const startOfPlanWeek = getStartOfWeek(planDate);
    const startOfSelectedWeek = getStartOfWeek(selectedDate);

    // Compare year, month, and day for the start of the week
    return (
      startOfPlanWeek.getFullYear() === startOfSelectedWeek.getFullYear() &&
      startOfPlanWeek.getMonth() === startOfSelectedWeek.getMonth() &&
      startOfPlanWeek.getDate() === startOfSelectedWeek.getDate()
    );
  });

  const weeklyStats = {
    totalPlans: filteredPlansByWeek.length,
    completedPlans: filteredPlansByWeek.filter(p => p.status === 'completed').length,
    averageCalories:
      Math.round(
        filteredPlansByWeek.reduce((sum, p) => sum + p.nutritionalInfo.totalCalories, 0) /
          (filteredPlansByWeek.length || 1) // Avoid division by zero
      ) || 0,
    totalUsers: Array.from(new Set(filteredPlansByWeek.map(p => p.userId))).length,
  };

  // --- Delete a meal plan from Firestore ---
  const handleDeletePlan = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'mealPlans', id));
      setMealPlans(prev => prev.filter(plan => plan.id !== id));
      Alert.alert('Success', 'Planning deleted successfully!'); // Replaced toast.success
    } catch (error) {
      console.error('Error deleting meal plan: ', error);
      Alert.alert('Error', 'Error deleting planning.'); // Replaced toast.error
    }
  };

  // --- Update meal plan status in Firestore ---
  const handleStatusChange = async (
    id: string,
    newStatus: 'planned' | 'completed' | 'cancelled'
  ) => {
    try {
      const planRef = doc(db, 'mealPlans', id);
      await updateDoc(planRef, { status: newStatus });
      setMealPlans(prev =>
        prev.map(plan => (plan.id === id ? { ...plan, status: newStatus } : plan))
      );
      Alert.alert('Success', 'Status updated successfully!'); // Replaced toast.success
    } catch (error) {
      console.error('Error updating meal plan status: ', error);
      Alert.alert('Error', 'Error updating status.'); // Replaced toast.error
    }
  };

  const exportWeeklyReport = () => {
    Alert.alert('Info', 'Exporting weekly report... (Logic to be implemented)'); // Replaced toast.info
    // Implement actual export logic here, e.g., generate CSV/PDF from filteredPlansByWeek
  };

  const generateAutomaticPlanning = async () => {
    // This is a placeholder. In a real app, this would involve:
    // 1. Fetching user preferences/data.
    // 2. Fetching available dishes/ingredients.
    // 3. Running an algorithm to generate meal plans.
    // 4. Adding these new meal plans to Firestore.
    Alert.alert('Success', 'Automatic planning generated for all users (simulated)!'); // Replaced toast.success
    try {
      const newPlan: Omit<MealPlan, 'id'> = {
        userId: 'auto-generated-user-id', // Example ID
        userName: 'Auto Generated User',
        date: new Date().toISOString().split('T')[0], // Today's date
        meals: {
          breakfast: 'Oatmeal with berries',
          lunch: 'Quinoa salad with vegetables',
          dinner: 'Grilled salmon with asparagus'
        },
        nutritionalInfo: {
          totalCalories: 1800,
          totalProtein: 80,
          totalCarbs: 160,
          totalFat: 60
        },
        status: 'planned'
      };
      const docRef = await addDoc(collection(db, 'mealPlans'), newPlan);
      setMealPlans(prev => [...prev, { id: docRef.id, ...newPlan }]);
      Alert.alert('Success', 'New auto-generated plan added!'); // Replaced toast.success
    } catch (error) {
      console.error('Error generating automatic plan: ', error);
      Alert.alert('Error', 'Error generating automatic plan.'); // Replaced toast.error
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#059669" />
        <Text style={styles.loadingText}>Chargement des plannings...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Header */}
      <View style={styles.headerContainer}>
        <View>
          <Text style={styles.headerTitle}>Gestion du Planning</Text>
          <Text style={styles.headerSubtitle}>Planification des repas pour tous les utilisateurs</Text>
        </View>
        <View style={styles.headerButtons}>
          <TouchableOpacity onPress={generateAutomaticPlanning} style={styles.generateButton}>
            <Icon name="plus" size={20} color="#fff" style={styles.iconMarginRight} />
            <Text style={styles.generateButtonText}>Génération Auto</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={exportWeeklyReport} style={styles.exportButton}>
            <Icon name="download" size={20} color="#374151" style={styles.iconMarginRight} />
            <Text style={styles.exportButtonText}>Export Rapport</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Statistics */}
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, styles.statCardBlue]}>
          <View style={styles.statContent}>
            <View>
              <Text style={styles.statLabel}>Total Plans</Text>
              <Text style={styles.statValue}>{weeklyStats.totalPlans}</Text>
            </View>
            <Icon name="calendar" size={32} color="#bfdbfe" /> {/* Blue-200 */}
          </View>
        </View>

        <View style={[styles.statCard, styles.statCardGreen]}>
          <View style={styles.statContent}>
            <View>
              <Text style={styles.statLabel}>Terminés</Text>
              <Text style={styles.statValue}>{weeklyStats.completedPlans}</Text>
            </View>
            <Icon name="clock" size={32} color="#bbf7d0" /> {/* Green-200 */}
          </View>
        </View>

        <View style={[styles.statCard, styles.statCardOrange]}>
          <View style={styles.statContent}>
            <View>
              <Text style={styles.statLabel}>Calories moy.</Text>
              <Text style={styles.statValue}>{weeklyStats.averageCalories}</Text>
            </View>
            <Icon name="trending-up" size={32} color="#fed7aa" /> {/* Orange-200 */}
          </View>
        </View>

        <View style={[styles.statCard, styles.statCardPurple]}>
          <View style={styles.statContent}>
            <View>
              <Text style={styles.statLabel}>Utilisateurs</Text>
              <Text style={styles.statValue}>{weeklyStats.totalUsers}</Text>
            </View>
            <Icon name="users" size={32} color="#ddd6fe" /> {/* Purple-200 */}
          </View>
        </View>
      </View>

      {/* Filters */}
      <View style={styles.filterCard}>
        <View style={styles.filterContainer}>
          <View style={styles.filterField}>
            <Text style={styles.filterLabel}>Semaine</Text>
            {/* For a real app, use a date picker library for native date input */}
            <TouchableOpacity style={styles.datePickerInput} onPress={() => Alert.alert("Date Picker", "Implement a native date picker here.")}>
              <Text>{selectedWeek}</Text>
            </TouchableOpacity>
            {/* Native DatePicker component would go here */}
          </View>

          <View style={styles.filterField}>
            <Text style={styles.filterLabel}>Statut</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={filterStatus}
                onValueChange={(itemValue) => setFilterStatus(itemValue)}
                style={styles.picker}
              >
                <Picker.Item label="Tous les statuts" value="" />
                <Picker.Item label="Planifié" value="planned" />
                <Picker.Item label="Terminé" value="completed" />
                <Picker.Item label="Annulé" value="cancelled" />
              </Picker>
            </View>
          </View>

          <View style={styles.filterField}>
            <Text style={styles.filterLabel}>Utilisateur</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={filterUser}
                onValueChange={(itemValue) => setFilterUser(itemValue)}
                style={styles.picker}
              >
                <Picker.Item label="Tous les utilisateurs" value="" />
                {availableUsers.map(user => (
                  <Picker.Item key={user.id} label={user.name} value={user.id} />
                ))}
              </Picker>
            </View>
          </View>
        </View>
      </View>

      {/* Planning Calendar View (List of Cards) */}
      <View style={styles.plansGrid}>
        {filteredPlansByWeek.map(plan => (
          <View key={plan.id} style={styles.planCard}>
            <View style={styles.planCardHeader}>
              <View>
                <Text style={styles.planCardTitle}>{plan.userName}</Text>
                <Text style={styles.planCardDate}>
                  {new Date(plan.date).toLocaleDateString('fr-FR', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </Text>
              </View>
              <View style={[styles.badge, getStatusColor(plan.status)]}>
                <Text style={styles.badgeText}>{getStatusLabel(plan.status)}</Text>
              </View>
            </View>

            <View style={styles.planCardContent}>
              {/* Meals */}
              <View style={styles.mealsContainer}>
                {plan.meals.breakfast && (
                  <View style={styles.mealItem}>
                    <View style={styles.mealIconContainerYellow}>
                      <Text style={styles.mealEmoji}>🌅</Text>
                    </View>
                    <View>
                      <Text style={styles.mealType}>Petit-déjeuner</Text>
                      <Text style={styles.mealName}>{plan.meals.breakfast}</Text>
                    </View>
                  </View>
                )}

                {plan.meals.lunch && (
                  <View style={styles.mealItem}>
                    <View style={styles.mealIconContainerOrange}>
                      <Text style={styles.mealEmoji}>☀️</Text>
                    </View>
                    <View>
                      <Text style={styles.mealType}>Déjeuner</Text>
                      <Text style={styles.mealName}>{plan.meals.lunch}</Text>
                    </View>
                  </View>
                )}

                {plan.meals.dinner && (
                  <View style={styles.mealItem}>
                    <View style={styles.mealIconContainerIndigo}>
                      <Text style={styles.mealEmoji}>🌙</Text>
                    </View>
                    <View>
                      <Text style={styles.mealType}>Dîner</Text>
                      <Text style={styles.mealName}>{plan.meals.dinner}</Text>
                    </View>
                  </View>
                )}
              </View>

              {/* Nutritional Information */}
              <View style={styles.nutritionalInfoCard}>
                <Text style={styles.nutritionalInfoTitle}>Informations nutritionnelles</Text>
                <View style={styles.nutritionalGrid}>
                  <View style={styles.nutritionalItem}>
                    <Text style={styles.nutritionalLabel}>Calories:</Text>
                    <Text style={styles.nutritionalValue}>{plan.nutritionalInfo.totalCalories}</Text>
                  </View>
                  <View style={styles.nutritionalItem}>
                    <Text style={styles.nutritionalLabel}>Protéines:</Text>
                    <Text style={styles.nutritionalValue}>{plan.nutritionalInfo.totalProtein}g</Text>
                  </View>
                  <View style={styles.nutritionalItem}>
                    <Text style={styles.nutritionalLabel}>Glucides:</Text>
                    <Text style={styles.nutritionalValue}>{plan.nutritionalInfo.totalCarbs}g</Text>
                  </View>
                  <View style={styles.nutritionalItem}>
                    <Text style={styles.nutritionalLabel}>Lipides:</Text>
                    <Text style={styles.nutritionalValue}>{plan.nutritionalInfo.totalFat}g</Text>
                  </View>
                </View>
              </View>

              {/* Actions */}
              <View style={styles.planCardActions}>
                <View style={styles.pickerContainerFlex}>
                  <Picker
                    selectedValue={plan.status}
                    onValueChange={(itemValue) => handleStatusChange(plan.id, itemValue as MealPlan['status'])}
                    style={styles.picker}
                  >
                    <Picker.Item label="Planifié" value="planned" />
                    <Picker.Item label="Terminé" value="completed" />
                    <Picker.Item label="Annulé" value="cancelled" />
                  </Picker>
                </View>
                <TouchableOpacity style={styles.editButtonSmall}>
                  <Icon name="edit" size={16} color="#374151" /> {/* text-gray-700 */}
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteButtonSmall}
                  onPress={() => handleDeletePlan(plan.id)}
                >
                  <Icon name="trash-2" size={16} color="#ef4444" /> {/* text-red-600 */}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}
      </View>

      {filteredPlansByWeek.length === 0 && (
        <View style={styles.noPlansCard}>
          <Icon name="calendar" size={64} color="#9ca3af" style={styles.noPlansIcon} />
          <Text style={styles.noPlansTitle}>Aucun planning trouvé</Text>
          <Text style={styles.noPlansText}>Aucun planning ne correspond aux filtres sélectionnés</Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc', // bg-gray-50
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    height: 256, // h-64
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#4b5563', // text-gray-600
  },
  headerContainer: {
    flexDirection: 'column',
    marginBottom: 24, // space-y-6 equivalent
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937', // text-gray-900
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#4b5563', // text-gray-600
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 12, // gap-3 equivalent
    marginTop: 16,
    flexWrap: 'wrap', // Allow buttons to wrap
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#7c3aed', // bg-violet-600
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  generateButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#d1d5db', // border-gray-300
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
  },
  exportButtonText: {
    color: '#1f2937', // text-gray-900
    fontWeight: '600',
    fontSize: 16,
  },
  iconMarginRight: {
    marginRight: 8,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16, // gap-6 equivalent
    marginBottom: 24,
  },
  statCard: {
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3, // Android shadow
    width: '48%', // For 2 columns on smaller screens
    marginBottom: 16, // Spacing between rows
    padding: 16, // p-6
    // Adjust for larger screens
    ...Platform.select({
      web: {
        '@media (min-width: 768px)': { // md breakpoint
          width: '48%',
        },
        '@media (min-width: 1024px)': { // lg breakpoint
          width: '23%', // For 4 columns (lg:grid-cols-4)
        },
      },
    }),
  },
  statCardBlue: {
    backgroundColor: '#3b82f6', // from-blue-500
    // No direct gradient in RN StyleSheet, so pick a primary color
  },
  statCardGreen: {
    backgroundColor: '#22c55e', // from-green-500
  },
  statCardOrange: {
    backgroundColor: '#f97316', // from-orange-500
  },
  statCardPurple: {
    backgroundColor: '#a855f7', // from-purple-500
  },
  statContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statLabel: {
    color: '#dbeafe', // blue-100 (example, adjust for other colors)
    fontSize: 14,
    marginBottom: 4,
  },
  statValue: {
    color: '#fff',
    fontSize: 30, // text-3xl
    fontWeight: 'bold',
  },
  filterCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16, // p-4
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    marginBottom: 24,
  },
  filterContainer: {
    flexDirection: 'column',
    gap: 16, // gap-4
    // On larger screens, switch to row layout
    ...Platform.select({
      web: {
        '@media (min-width: 768px)': { // md breakpoint
          flexDirection: 'row',
        },
      },
    }),
  },
  filterField: {
    flex: 1, // Distribute space
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600', // font-medium
    color: '#374151', // text-gray-700
    marginBottom: 4,
  },
  datePickerInput: {
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    height: 44,
    justifyContent: 'center', // Vertically center text
  },
  pickerContainer: {
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden', // Clips the picker on Android
    height: 44, // Match input height
    justifyContent: 'center',
  },
  picker: {
    height: 44, // Match container height
    width: '100%',
  },
  plansGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16, // gap-6
    marginBottom: 24,
  },
  planCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    width: '100%', // Default to full width
    marginBottom: 16, // Space between cards
    // Responsive widths
    ...Platform.select({
      web: {
        '@media (min-width: 768px)': { // lg breakpoint (from original code)
          width: '48%', // 2 columns
        },
        '@media (min-width: 1280px)': { // xl breakpoint (from original code)
          width: '31%', // 3 columns
        },
      },
    }),
  },
  planCardHeader: {
    backgroundColor: '#f8fafc', // from-slate-50, to-slate-100 (simplified)
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16, // Added margin to separate from content
  },
  planCardTitle: {
    fontSize: 18, // text-lg
    fontWeight: '600', // font-medium
    color: '#1f2937', // text-gray-900
  },
  planCardDate: {
    fontSize: 14,
    color: '#4b5563', // text-gray-600
  },
  badge: {
    borderRadius: 9999, // full rounded
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600', // font-medium
    color: '#fff', // Default badge text color, overridden by specific badge styles
  },
  badgeGreen: { backgroundColor: '#dcfce7', }, // bg-green-100
  badgeBlue: { backgroundColor: '#dbeafe', }, // bg-blue-100
  badgeRed: { backgroundColor: '#fee2e2', }, // bg-red-100
  badgeGray: { backgroundColor: '#e5e7eb', }, // bg-gray-100
  planCardContent: {
    padding: 16, // p-6
  },
  mealsContainer: {
    marginBottom: 24, // space-y-4 mb-6
  },
  mealItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12, // gap-3
    padding: 12, // p-3
    borderRadius: 8,
    marginBottom: 10, // Space between meal items
  },
  mealIconContainerYellow: {
    width: 32,
    height: 32,
    backgroundColor: '#fef3c7', // bg-yellow-200
    borderRadius: 9999, // rounded-full
    justifyContent: 'center',
    alignItems: 'center',
  },
  mealIconContainerOrange: {
    width: 32,
    height: 32,
    backgroundColor: '#fed7aa', // bg-orange-200
    borderRadius: 9999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mealIconContainerIndigo: {
    width: 32,
    height: 32,
    backgroundColor: '#c7d2fe', // bg-indigo-200
    borderRadius: 9999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mealEmoji: {
    fontSize: 12, // text-xs
    fontWeight: '600', // font-medium
  },
  mealType: {
    fontSize: 14,
    fontWeight: '600', // font-medium
    color: '#374151', // text-gray-700
  },
  mealName: {
    fontSize: 14,
    color: '#4b5563', // text-gray-600
  },
  nutritionalInfoCard: {
    backgroundColor: '#f9fafb', // bg-gray-50
    borderRadius: 8,
    padding: 16, // p-4
    marginBottom: 16, // mb-4
  },
  nutritionalInfoTitle: {
    fontSize: 16,
    fontWeight: '600', // font-medium
    color: '#1f2937', // text-gray-900
    marginBottom: 12, // mb-3
  },
  nutritionalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12, // gap-3
  },
  nutritionalItem: {
    width: '48%', // grid-cols-2
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  nutritionalLabel: {
    fontSize: 14,
    color: '#4b5563', // text-gray-600
  },
  nutritionalValue: {
    fontSize: 14,
    fontWeight: '600', // font-medium
    color: '#1f2937', // text-gray-900
  },
  planCardActions: {
    flexDirection: 'row',
    gap: 8, // gap-2
    alignItems: 'center',
  },
  pickerContainerFlex: {
    flex: 1, // flex-1
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
    height: 44, // Consistent height for button row
    justifyContent: 'center',
  },
  editButtonSmall: {
    padding: 8, // size="sm" equivalent
    borderRadius: 8,
    borderColor: '#d1d5db',
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButtonSmall: {
    padding: 8, // size="sm" equivalent
    borderRadius: 8,
    backgroundColor: '#fef2f2', // destructive variant bg
    borderColor: '#fca5a5', // destructive variant border
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noPlansCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingVertical: 48,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    marginBottom: 24,
  },
  noPlansIcon: {
    marginBottom: 16,
  },
  noPlansTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 8,
  },
  noPlansText: {
    color: '#4b5563',
    textAlign: 'center',
  },
});

export default PlanningManagement;