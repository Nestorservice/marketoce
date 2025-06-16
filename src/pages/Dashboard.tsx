import React, { useEffect, useState, useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import {
  Calendar,
  ChefHat,
  ShoppingCart,
  Bot,
  Plus,
  Clock,
  Users,
  Package,
  DollarSign,
  CheckCircle2,
} from 'lucide-react-native';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import Layout from '../components/Layout';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { db, collection, onSnapshot } from '../services/firebase';

const Dashboard = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigation = useNavigation();

  const [totalDishes, setTotalDishes] = useState(0);
  const [plannedMealsCount, setPlannedMealsCount] = useState(0);
  const [totalHouseholdSize, setTotalHouseholdSize] = useState(0);
  const [totalShoppingItems, setTotalShoppingItems] = useState(0);
  const [totalPurchasedItems, setTotalPurchasedItems] = useState(0);
  const [totalEstimatedBudget, setTotalEstimatedBudget] = useState(0);
  const [currentWeekMenu, setCurrentWeekMenu] = useState([]);

  const getMondayOfCurrentWeek = useCallback(() => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    const monday = new Date(today.setDate(diff));
    monday.setHours(0, 0, 0, 0);
    return monday;
  }, []);

  const formatDate = (date) => {
    return date.toISOString().split('T')[0];
  };

  useEffect(() => {
    const dishesCollectionRef = collection(db, 'dishes');
    const unsubscribe = onSnapshot(
      dishesCollectionRef,
      (snapshot) => {
        setTotalDishes(snapshot.size);
      },
      (error) => {
        console.error('Error loading dishes count:', error);
      }
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const mealPlansCollectionRef = collection(db, 'mealPlans');
    const monday = getMondayOfCurrentWeek();
    const weekDaysArray = Array.from({ length: 7 }, (_, i) => {
      const day = new Date(monday);
      day.setDate(monday.getDate() + i);
      return {
        date: formatDate(day),
        display: day.toLocaleDateString('fr-FR', { weekday: 'long' }),
      };
    });

    const unsubscribe = onSnapshot(
      mealPlansCollectionRef,
      (snapshot) => {
        let count = 0;
        const fetchedWeekMenu = [];
        const currentWeekPlans = {};

        snapshot.docs.forEach((doc) => {
          const planDate = doc.id;
          const planData = doc.data();

          if (weekDaysArray.some((day) => day.date === planDate)) {
            currentWeekPlans[planDate] = { ...planData, date: planDate };
            if (planData.petit_dejeuner) count++;
            if (planData.dejeuner) count++;
            if (planData.diner) count++;
          }
        });
        setPlannedMealsCount(count);

        weekDaysArray.forEach((day) => {
          const plan = currentWeekPlans[day.date];
          if (plan) {
            if (plan.petit_dejeuner) {
              fetchedWeekMenu.push({
                day: day.display,
                meal: plan.petit_dejeuner.name,
                type: 'lunch',
              });
            }
            if (plan.dejeuner) {
              fetchedWeekMenu.push({
                day: day.display,
                meal: plan.dejeuner.name,
                type: 'lunch',
              });
            }
            if (plan.diner) {
              fetchedWeekMenu.push({
                day: day.display,
                meal: plan.diner.name,
                type: 'dinner',
              });
            }
          }
        });
        setCurrentWeekMenu(fetchedWeekMenu);
      },
      (error) => {
        console.error('Error loading meal plans:', error);
      }
    );
    return () => unsubscribe();
  }, [getMondayOfCurrentWeek]);

  useEffect(() => {
    const shoppingListsCollectionRef = collection(db, 'shoppingLists');
    const unsubscribe = onSnapshot(
      shoppingListsCollectionRef,
      (snapshot) => {
        let householdSum = 0;
        let totalItems = 0;
        let purchasedItems = 0;
        let estimatedBudgetSum = 0;

        snapshot.docs.forEach((doc) => {
          const listData = doc.data();
          householdSum += listData.householdSize || 0;
          estimatedBudgetSum += listData.estimatedBudget || 0;

          if (listData.items) {
            totalItems += listData.items.length;
            purchasedItems += listData.items.filter((item) => item.purchased).length;
          }
        });
        setTotalHouseholdSize(householdSum);
        setTotalShoppingItems(totalItems);
        setTotalPurchasedItems(purchasedItems);
        setTotalEstimatedBudget(estimatedBudgetSum);
      },
      (error) => {
        console.error('Error loading shopping lists:', error);
      }
    );
    return () => unsubscribe();
  }, []);

  const quickActions = [
    {
      title: t('dashboard.addPlate'),
      description: t('dashboard.addPlateDesc'),
      icon: ChefHat,
      link: 'MesPlats',
      color: '#3b82f6',
    },
    {
      title: t('dashboard.planWeek'),
      description: t('dashboard.planWeekDesc'),
      icon: Calendar,
      link: 'Programmation',
      color: '#22c55e',
    },
    {
      title: t('dashboard.generateList'),
      description: t('dashboard.generateListDesc'),
      icon: ShoppingCart,
      link: 'ListeDeCourses',
      color: '#f97316',
    },
    {
      title: t('dashboard.askAI'),
      description: t('dashboard.askAIDesc'),
      icon: Bot,
      link: 'Assistant',
      color: '#9333ea',
    },
  ];

  const stats = [
    {
      title: t('dashboard.savedDishes'),
      value: totalDishes.toString(),
      icon: ChefHat,
      color: '#dbeafe',
      textColor: '#3b82f6',
    },
    {
      title: t('dashboard.plannedMeals'),
      value: plannedMealsCount.toString(),
      icon: Calendar,
      color: '#dcfce7',
      textColor: '#22c55e',
    },
    {
      title: t('dashboard.people'),
      value: totalHouseholdSize.toString(),
      icon: Users,
      color: '#ffedd5',
      textColor: '#f97316',
    },
    {
      title: t('dashboard.shoppingItems'),
      value: totalShoppingItems.toString(),
      icon: Package,
      color: '#fce7f3',
      textColor: '#ec4899',
    },
    {
      title: t('dashboard.estimatedBudget'),
      value: `${totalEstimatedBudget.toFixed(2)}€`,
      icon: DollarSign,
      color: '#fee2e2',
      textColor: '#ef4444',
    },
    {
      title: t('dashboard.purchasedItems'),
      value: totalPurchasedItems.toString(),
      icon: CheckCircle2,
      color: '#ccfbf1',
      textColor: '#14b8a6',
    },
  ];

  return (
    <Layout>
      <ScrollView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>
              {t('dashboard.welcome')}, {user?.firstName || t('dashboard.user')} ! 👋
            </Text>
            <Text style={styles.headerSubtitle}>
              {t('dashboard.readyToPlan')}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('Programmation')}
            style={styles.headerButton}
          >
            <Plus size={20} color="#15803d" />
            <Text style={styles.headerButtonText}>{t('dashboard.planThisWeek')}</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} style={styles.statCard}>
                <CardContent style={styles.statContent}>
                  <Text style={styles.statTitle}>{stat.title}</Text>
                  <Text style={styles.statValue}>{stat.value}</Text>
                  <View style={[styles.statIconContainer, { backgroundColor: stat.color }]}>
                    <Icon size={24} color={stat.textColor} />
                  </View>
                </CardContent>
              </Card>
            );
          })}
        </View>

        <View style={styles.sectionContainer}>
          {/* Quick Actions */}
          <View>
            <Text style={styles.sectionTitle}>{t('dashboard.quickActions')}</Text>
            <View style={styles.quickActionsContainer}>
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <TouchableOpacity
                    key={index}
                    onPress={() => navigation.navigate(action.link)}
                    style={styles.quickActionCard}
                  >
                    <View style={[styles.quickActionIconContainer, { backgroundColor: action.color }]}>
                      <Icon size={24} color="#ffffff" />
                    </View>
                    <Text style={styles.quickActionTitle}>{action.title}</Text>
                    <Text style={styles.quickActionDescription}>{action.description}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Week Menu Preview */}
          <View>
            <View style={styles.weekMenuHeader}>
              <Text style={styles.sectionTitle}>{t('dashboard.weekMenu')}</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Programmation')}>
                <Text style={styles.seeAllText}>{t('dashboard.seeAll')}</Text>
              </TouchableOpacity>
            </View>
            <Card style={styles.weekMenuCard}>
              <CardContent style={styles.weekMenuContent}>
                {currentWeekMenu.length > 0 ? (
                  <View style={styles.weekMenuList}>
                    {currentWeekMenu.map((item, index) => (
                      <View key={index} style={styles.weekMenuItem}>
                        <View style={styles.weekMenuIconContainer}>
                          <Clock size={20} color="#16a34a" />
                        </View>
                        <View style={styles.weekMenuDetails}>
                          <Text style={styles.weekMenuDay}>{item.day}</Text>
                          <Text style={styles.weekMenuMeal}>{item.meal}</Text>
                        </View>
                        <Badge
                          style={[
                            styles.weekMenuBadge,
                            item.type === 'lunch' ? styles.badgeLunch : styles.badgeDinner,
                          ]}
                        >
                          {item.type === 'lunch' ? t('dashboard.lunch') : t('dashboard.dinner')}
                        </Badge>
                      </View>
                    ))}
                  </View>
                ) : (
                  <View style={styles.emptyMenuContainer}>
                    <Calendar size={48} color="#d1d5db" />
                    <Text style={styles.emptyMenuText}>{t('dashboard.noMealsPlanned')}</Text>
                    <TouchableOpacity
                      onPress={() => navigation.navigate('Programmation')}
                      style={styles.planButton}
                    >
                      <Plus size={16} color="#ffffff" />
                      <Text style={styles.planButtonText}>{t('dashboard.startPlanning')}</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </CardContent>
            </Card>
          </View>
        </View>

        {/* Recent Activity */}
        <Card style={styles.activityCard}>
          <CardContent style={styles.activityContent}>
            <Text style={styles.sectionTitle}>{t('dashboard.recentActivity')}</Text>
            <View style={styles.activityList}>
              <View style={styles.activityItem}>
                <View style={[styles.activityIconContainer, { backgroundColor: '#dbeafe' }]}>
                  <ChefHat size={20} color="#3b82f6" />
                </View>
                <View style={styles.activityDetails}>
                  <Text style={styles.activityTitle}>{t('dashboard.newDishAdded')}</Text>
                  <Text style={styles.activityDescription}>
                    {t('dashboard.quinoaSalad')} • {t('dashboard.twoHoursAgo')}
                  </Text>
                </View>
              </View>
              <View style={styles.activityItem}>
                <View style={[styles.activityIconContainer, { backgroundColor: '#dcfce7' }]}>
                  <Calendar size={20} color="#22c55e" />
                </View>
                <View style={styles.activityDetails}>
                  <Text style={styles.activityTitle}>{t('dashboard.weekMenuUpdated')}</Text>
                  <Text style={styles.activityDescription}>
                    {t('dashboard.sevenMealsPlanned')} • {t('dashboard.yesterday')}
                  </Text>
                </View>
              </View>
              <View style={styles.activityItem}>
                <View style={[styles.activityIconContainer, { backgroundColor: '#f3e8ff' }]}>
                  <Bot size={20} color="#9333ea" />
                </View>
                <View style={styles.activityDetails}>
                  <Text style={styles.activityTitle}>{t('dashboard.aiAdviceReceived')}</Text>
                  <Text style={styles.activityDescription}>
                    {t('dashboard.nutritionSuggestions')} • {t('dashboard.threeDaysAgo')}
                  </Text>
                </View>
              </View>
            </View>
          </CardContent>
        </Card>
      </ScrollView>
    </Layout>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  header: {
    backgroundColor: '#16a34a',
    borderRadius: 16,
    padding: 32,
    marginBottom: 32,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 18,
    color: '#d1fae5',
  },
  headerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  headerButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#15803d',
    marginLeft: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 32,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 24,
  },
  statTitle: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 4,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionContainer: {
    gap: 32,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 24,
  },
  quickActionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  quickActionCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  quickActionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  quickActionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  quickActionDescription: {
    fontSize: 14,
    color: '#6b7280',
  },
  weekMenuHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  seeAllText: {
    fontSize: 14,
    color: '#16a34a',
    fontWeight: '500',
  },
  weekMenuCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  weekMenuContent: {
    padding: 24,
  },
  weekMenuList: {
    gap: 16,
  },
  weekMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 12,
    gap: 16,
  },
  weekMenuIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#f0fdf4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  weekMenuDetails: {
    flex: 1,
  },
  weekMenuDay: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
  weekMenuMeal: {
    fontSize: 14,
    color: '#6b7280',
  },
  weekMenuBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 12,
    fontWeight: '500',
  },
  badgeLunch: {
    backgroundColor: '#dbeafe',
    color: '#1e40af',
  },
  badgeDinner: {
    backgroundColor: '#ffedd5',
    color: '#c2410c',
  },
  emptyMenuContainer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyMenuText: {
    fontSize: 16,
    color: '#6b7280',
    marginVertical: 16,
  },
  planButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16a34a',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 8,
  },
  planButtonText: {
    fontSize: 14,
    color: '#ffffff',
    fontWeight: '500',
  },
  activityCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  activityContent: {
    padding: 24,
  },
  activityList: {
    gap: 16,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    padding: 16,
    gap: 16,
  },
  activityIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activityDetails: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
  activityDescription: {
    fontSize: 14,
    color: '#6b7280',
  },
});

export default Dashboard;