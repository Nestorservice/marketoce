import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Modal,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { db } from '../services/firebase';
import { collection, getDocs, doc, setDoc, deleteField, onSnapshot } from 'firebase/firestore';

interface Dish {
  id: string;
  name: string;
  category: 'petit_dejeuner' | 'dejeuner' | 'diner';
  cookingTime: number;
  servings: number;
  calories: number;
  isVegetarian: boolean;
  isHalal: boolean;
  isGlutenFree: boolean;
  isSportFriendly: boolean;
}

interface MealPlan {
  date: string;
  petit_dejeuner?: Dish;
  dejeuner?: Dish;
  diner?: Dish;
}

const Programmation: React.FC = () => {
  const [currentWeek, setCurrentWeek] = useState(() => {
    const today = new Date();
    return new Date(today.setDate(today.getDate() - today.getDay() + 1));
  });
  const [mealPlans, setMealPlans] = useState<MealPlan[]>([]);
  const [availableDishes, setAvailableDishes] = useState<Dish[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedMealType, setSelectedMealType] = useState<'petit_dejeuner' | 'dejeuner' | 'diner'>('dejeuner');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const formatDate = (date: Date): string => {
    return date.toISOString().split('T')[0];
  };

  const formatDisplayDate = (date: Date): string => {
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
    });
  };

  const getWeekDays = useCallback(() => {
    const days = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(currentWeek);
      day.setDate(currentWeek.getDate() + i);
      days.push(day);
    }
    return days;
  }, [currentWeek]);

  useEffect(() => {
    const fetchDishes = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'dishes'));
        const dishesList: Dish[] = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        } as Dish));
        setAvailableDishes(dishesList);
      } catch (error) {
        console.error('Erreur lors du chargement des plats :', error);
        Toast.show({ type: 'error', text1: 'Impossible de charger les plats disponibles.' });
      }
    };
    fetchDishes();
  }, []);

  useEffect(() => {
    const weekStart = formatDate(getWeekDays()[0]);
    const weekEnd = formatDate(getWeekDays()[6]);
    const mealPlansRef = collection(db, 'mealPlans');
    const unsubscribe = onSnapshot(mealPlansRef, (snapshot) => {
      const plansList: MealPlan[] = snapshot.docs
        .map((doc) => ({
          date: doc.id,
          ...doc.data(),
        } as MealPlan))
        .filter((plan) => plan.date >= weekStart && plan.date <= weekEnd);
      setMealPlans(plansList);
    }, (error) => {
      console.error('Erreur lors du chargement des plans de repas :', error);
      Toast.show({ type: 'error', text1: 'Impossible de charger les plans de repas.' });
    });
    return () => unsubscribe();
  }, [currentWeek, getWeekDays]);

  const getMealPlanForDate = (date: string): MealPlan => {
    return mealPlans.find((plan) => plan.date === date) || { date };
  };

  const getDishesForMealType = (mealType: 'petit_dejeuner' | 'dejeuner' | 'diner') => {
    return availableDishes.filter((dish) => dish.category === mealType);
  };

  const addDishToPlan = async (date: string, mealType: 'petit_dejeuner' | 'dejeuner' | 'diner', dish: Dish) => {
    const docRef = doc(db, 'mealPlans', date);
    const dishDataToSave = {
      id: dish.id,
      name: dish.name,
      category: dish.category,
      cookingTime: dish.cookingTime,
      servings: dish.servings,
      calories: dish.calories,
      isVegetarian: dish.isVegetarian,
      isHalal: dish.isHalal,
      isGlutenFree: dish.isGlutenFree,
      isSportFriendly: dish.isSportFriendly,
    };
    try {
      await setDoc(docRef, { date, [mealType]: dishDataToSave }, { merge: true });
      setIsModalOpen(false);
      Toast.show({ type: 'success', text1: 'Plat ajouté au planning' });
    } catch (error) {
      console.error('Erreur lors de l’ajout du plat au planning :', error);
      Toast.show({ type: 'error', text1: 'Impossible d’ajouter le plat au planning.' });
    }
  };

  const removeDishFromPlan = async (date: string, mealType: 'petit_dejeuner' | 'dejeuner' | 'diner') => {
    const docRef = doc(db, 'mealPlans', date);
    try {
      await setDoc(docRef, { [mealType]: deleteField() }, { merge: true });
      Toast.show({ type: 'success', text1: 'Plat retiré du planning' });
    } catch (error) {
      console.error('Erreur lors de la suppression du plat du planning :', error);
      Toast.show({ type: 'error', text1: 'Impossible de retirer le plat du planning.' });
    }
  };

  const previousWeek = () => {
    const newWeek = new Date(currentWeek);
    newWeek.setDate(currentWeek.getDate() - 7);
    setCurrentWeek(newWeek);
  };

  const nextWeek = () => {
    const newWeek = new Date(currentWeek);
    newWeek.setDate(currentWeek.getDate() + 7);
    setCurrentWeek(newWeek);
  };

  const openMealSelector = (date: string, mealType: 'petit_dejeuner' | 'dejeuner' | 'diner') => {
    setSelectedDate(date);
    setSelectedMealType(mealType);
    setIsModalOpen(true);
  };

  const getMealTypeLabel = (mealType: string) => {
    const labels = {
      petit_dejeuner: 'Petit-déjeuner',
      dejeuner: 'Déjeuner',
      diner: 'Dîner',
    };
    return labels[mealType as keyof typeof labels] || mealType;
  };

  const getTotalCaloriesForDay = (date: string) => {
    const plan = getMealPlanForDate(date);
    let total = 0;
    if (plan.petit_dejeuner) total += plan.petit_dejeuner.calories;
    if (plan.dejeuner) total += plan.dejeuner.calories;
    if (plan.diner) total += plan.diner.calories;
    return total;
  };

  const generateAISuggestions = async () => {
    Toast.show({ type: 'info', text1: 'Génération des suggestions IA en cours...' });
    try {
      const today = new Date();
      const dateStr = formatDate(today);
      const suggestedMeals: { type: 'petit_dejeuner' | 'dejeuner' | 'diner'; dish: Dish | undefined }[] = [
        { type: 'petit_dejeuner', dish: availableDishes.find((d) => d.category === 'petit_dejeuner' && d.id === '2') },
        { type: 'dejeuner', dish: availableDishes.find((d) => d.category === 'dejeuner' && d.id === '1') },
        { type: 'diner', dish: availableDishes.find((d) => d.category === 'diner' && d.id === '3') },
      ];
      for (const suggestion of suggestedMeals) {
        if (suggestion.dish) {
          await addDishToPlan(dateStr, suggestion.type, suggestion.dish);
        }
      }
      Toast.show({ type: 'success', text1: 'Suggestions IA appliquées avec succès!' });
    } catch (error) {
      console.error('Erreur lors de la génération des suggestions IA :', error);
      Toast.show({ type: 'error', text1: 'Erreur lors de la génération des suggestions.' });
    }
  };

  const weekDays = getWeekDays();

  const renderDay = ({ item: day }: { item: Date }) => {
    const dateStr = formatDate(day);
    const plan = getMealPlanForDate(dateStr);
    const totalCalories = getTotalCaloriesForDay(dateStr);
    const isToday = formatDate(new Date()) === dateStr;

    return (
      <View style={[styles.card, isToday && styles.todayCard]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.dayTitle, isToday && styles.todayTitle]}>
            {formatDisplayDate(day)}
          </Text>
          {isToday && <View style={styles.todayBadge}><Text style={styles.badgeText}>Aujourd'hui</Text></View>}
          {totalCalories > 0 && (
            <View style={styles.caloriesBadge}>
              <Text style={styles.badgeText}>{totalCalories} cal</Text>
            </View>
          )}
        </View>
        <View style={styles.cardContent}>
          {/* Petit-déjeuner */}
          <View style={styles.mealSection}>
            <Text style={styles.mealTitle}>
              <Ionicons name="restaurant" size={12} color="#F97316" /> Petit-déjeuner
            </Text>
            {plan.petit_dejeuner ? (
              <View style={[styles.mealCard, { backgroundColor: '#FFF7ED' }]}>
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => removeDishFromPlan(dateStr, 'petit_dejeuner')}
                >
                  <Ionicons name="close" size={16} color="#EF4444" />
                </TouchableOpacity>
                <Text style={styles.mealName} numberOfLines={2}>{plan.petit_dejeuner.name}</Text>
                <View style={styles.mealInfo}>
                  <View style={styles.infoItem}>
                    <Ionicons name="time-outline" size={12} color="#6B7280" />
                    <Text style={styles.infoText}>{plan.petit_dejeuner.cookingTime}min</Text>
                  </View>
                  <Text style={[styles.infoText, { color: '#F97316' }]}>{plan.petit_dejeuner.calories} cal</Text>
                </View>
              </View>
            ) : (
              <TouchableOpacity
                style={[styles.addButton, { borderColor: '#F97316' }]}
                onPress={() => openMealSelector(dateStr, 'petit_dejeuner')}
              >
                <Ionicons name="add" size={16} color="#F97316" />
                <Text style={[styles.addButtonText, {mediapackage.json
{
  "name": "my-app",
  "version": "0.1.0",
  "private": true,
  "dependencies": {
    "@react-native-async-storage/async-storage": "^3.1.0",
    "@react-native-picker/picker": "^2.8.0",
    "@react-navigation/native": "^6.1.9",
    "@react-navigation/native-stack": "^6.9.14",
    "firebase": "^10.12.2",
    "react": "^18.2.0",
    "react-native": "^0.74.5",
    "react-native-safe-area-context": "^4.10.5",
    "react-native-screens": "^3.31.1",
    "react-native-toast-message": "^2.2.0",
    "react-native-vector-icons": "^10.1.0"
  }
} 'dejeuner')}>
                <Ionicons name="add" size={16} color="#22C55E" />
                <Text style={[styles.addButtonText, { color: '#22C55E' }]}>Ajouter</Text>
              </TouchableOpacity>
            )}
          </View>
          {/* Dîner */}
          <View style={styles.mealSection}>
            <Text style={styles.mealTitle}>
              <Ionicons name="restaurant" size={12} color="#2563EB" /> Dîner
            </Text>
            {plan.diner ? (
              <View style={[styles.mealCard, { backgroundColor: '#EFF6FF' }]}>
                <TouchableOpacity
                  style={styles.removeButton}
                  onPress={() => removeDishFromPlan(dateStr, 'diner')}
                >
                  <Ionicons name="close" size={16} color="#EF4444" />
                </TouchableOpacity>
                <Text style={styles.mealName} numberOfLines={2}>{plan.diner.name}</Text>
                <View style={styles.mealInfo}>
                  <View style={styles.infoItem}>
                    <Ionicons name="time-outline" size={12} color="#6B7280" />
                    <Text style={styles.infoText}>{plan.diner.cookingTime}min</Text>
                  </View>
                  <Text style={[styles.infoText, { color: '#2563EB' }]}>{plan.diner.calories} cal</Text>
                </View>
              </View>
            ) : (
              <TouchableOpacity
                style={[styles.addButton, { borderColor: '#2563EB' }]}
                onPress={() => openMealSelector(dateStr, 'diner')}
              >
                <Ionicons name="add" size={16} color="#2563EB" />
                <Text style={[styles.addButtonText, { color: '#2563EB' }]}>Ajouter</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  };

  const renderDish = ({ item: dish }: { item: Dish }) => (
    <TouchableOpacity
      style={styles.dishCard}
      onPress={() => addDishToPlan(selectedDate, selectedMealType, dish)}
    >
      <View style={styles.dishContent}>
        <View style={styles.dishInfo}>
          <Text style={styles.dishName}>{dish.name}</Text>
          <Text style={styles.dishDescription}>Cliquez pour ajouter</Text>
          <View style={styles.dishDetails}>
            <View style={styles.infoItem}>
              <Ionicons name="time-outline" size={12} color="#6B7280" />
              <Text style={styles.infoText}>{dish.cookingTime}min</Text>
            </View>
            <View style={styles.infoItem}>
              <Ionicons name="people-outline" size={12} color="#6B7280" />
              <Text style={styles.infoText}>{dish.servings}p</Text>
            </View>
            <Text style={[styles.infoText, { color: '#22C55E' }]}>{dish.calories} cal</Text>
          </View>
          <View style={styles.badgeContainer}>
            {dish.isVegetarian && (
              <View style={[styles.badge, { borderColor: '#22C55E' }]}>
                <Text style={[styles.badgeText, { color: '#22C55E' }]}>Végétarien</Text>
              </View>
            )}
            {dish.isHalal && (
              <View style={[styles.badge, { borderColor: '#2563EB' }]}>
                <Text style={[styles.badgeText, { color: '#2563EB' }]}>Halal</Text>
              </View>
            )}
            {dish.isGlutenFree && (
              <View style={[styles.badge, { borderColor: '#F97316' }]}>
                <Text style={[styles.badgeText, { color: '#F97316' }]}>Sans gluten</Text>
              </View>
            )}
            {dish.isSportFriendly && (
              <View style={[styles.badge, { borderColor: '#A78BFA' }]}>
                <Text style={[styles.badgeText, { color: '#A78BFA' }]}>Sport</Text>
              </View>
            )}
          </View>
        </View>
        <Ionicons name="restaurant" size={48} color="#D1D5DB" />
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Programmation des repas 🍽️</Text>
        <Text style={styles.headerSubtitle}>Planifiez vos repas intelligemment pour la semaine</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity style={styles.aiButton} onPress={generateAISuggestions}>
            <Ionicons name="sparkles" size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>Suggestions IA</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.statsButton}>
            <Ionicons name="stats-chart" size={20} color="#FFFFFF" />
            <Text style={styles.buttonText}>Statistiques</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.weekNavigation}>
        <TouchableOpacity style={styles.navButton} onPress={previousWeek}>
          <Ionicons name="chevron-back" size={16} color="#4B5563" />
          <Text style={styles.navButtonText}>Semaine précédente</Text>
        </TouchableOpacity>
        <View style={styles.weekInfo}>
          <Text style={styles.weekTitle}>Semaine du {formatDisplayDate(weekDays[0])}</Text>
          <Text style={styles.weekSubtitle}>au {formatDisplayDate(weekDays[6])}</Text>
        </View>
        <TouchableOpacity style={styles.navButton} onPress={nextWeek}>
          <Text style={styles.navButtonText}>Semaine suivante</Text>
          <Ionicons name="chevron-forward" size={16} color="#4B5563" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={weekDays}
        renderItem={renderDay}
        keyExtractor={(item) => formatDate(item)}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.dayList}
      />

      <Modal visible={isModalOpen} animationType="slide" transparent={true}>
        <View style={styles.modalContainer}>
          <ScrollView contentContainerStyle={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Ionicons name="restaurant" size={20} color="#111827" />
              <Text style={styles.modalTitle}>
                Choisir un plat pour {getMealTypeLabel(selectedMealType)}
              </Text>
            </View>
            <FlatList
              data={getDishesForMealType(selectedMealType)}
              renderItem={renderDish}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.dishList}
            />
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  header: {
    backgroundColor: '#22C55E',
    padding: 16,
    borderRadius: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#E5E7EB',
  },
  headerButtons: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 12,
  },
  aiButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 12,
    borderRadius: 8,
  },
  statsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  buttonText: {
    fontSize: 16,
    color: '#FFFFFF',
    marginLeft: 8,
  },
  weekNavigation: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#BFDBFE',
    borderRadius: 8,
    margin: 16,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
  },
  navButtonText: {
    fontSize: 16,
    color: '#4B5563',
    marginHorizontal: 8,
  },
  weekInfo: {
    alignItems: 'center',
  },
  weekTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  weekSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  dayList: {
    padding: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginRight: 16,
    width: 250,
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
  todayCard: {
    borderWidth: 2,
    borderColor: '#22C55E',
  },
  cardHeader: {
    padding: 16,
    paddingBottom: 8,
  },
  dayTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#374151',
    textAlign: 'center',
  },
  todayTitle: {
    color: '#22C55E',
  },
  todayBadge: {
    backgroundColor: '#22C55E',
    borderRadius: 12,
    paddingVertical: 4,
    paddingHorizontal: 8,
    marginTop: 4,
    alignSelf: 'center',
  },
  caloriesBadge: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    paddingVertical: 4,
    paddingHorizontal: 8,
    marginTop: 4,
    alignSelf: 'center',
  },
  badgeText: {
    fontSize: 12,
    color: '#FFFFFF',
  },
  cardContent: {
    padding: 16,
    paddingTop: 0,
  },
  mealSection: {
    marginBottom: 16,
  },
  mealTitle: {
    fontSize: 12,
    fontWeight: '500',
    color: '#F97316',
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  mealCard: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F97316',
    position: 'relative',
  },
  removeButton: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  mealName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    marginRight: 24,
  },
  mealInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoText: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 4,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 8,
  },
  addButtonText: {
    fontSize: 14,
    marginLeft: 8,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    margin: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginLeft: 8,
  },
  dishList: {
    paddingBottom: 16,
  },
  dishCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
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
  dishContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dishInfo: {
    flex: 1,
    marginRight: 16,
  },
  dishName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  dishDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
  },
  dishDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  badgeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  badge: {
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 4,
    paddingHorizontal: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  badgeText: {
    fontSize: 12,
    color: '#374151',
  },
});

export default Programmation;