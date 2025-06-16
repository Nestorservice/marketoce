import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import { Card } from 'react-native-paper'; // A common choice for card-like components in RN
import Icon from 'react-native-vector-icons/Feather'; // Using Feather icons, similar to Lucide

// Import Firebase functions (assuming your firebase.ts is set up correctly for RN)
import { db, collection, getDocs, query, where } from '../../services/firebase';
// For notifications, you might use 'react-native-toast-message' or a similar library.
// For simplicity, I'll use console.error for now, but you'd integrate a toast library.
// import Toast from 'react-native-toast-message';

// Define types for better readability and maintainability
interface StatCardProps {
  title: string;
  value: string;
  change: string;
  iconName: string; // Icon name as string for react-native-vector-icons
  color: string;
  bgColor: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, change, iconName, color, bgColor }) => (
  <Card style={styles.card}>
    <Card.Content style={styles.cardContent}>
      <View style={styles.cardHeader}>
        <View style={[styles.iconContainer, { backgroundColor: bgColor }]}>
          <Icon name={iconName} size={24} color={color} />
        </View>
        <Text style={styles.changeText}>{change}</Text>
      </View>
      <Text style={styles.valueText}>{value}</Text>
      <Text style={styles.titleText}>{title}</Text>
    </Card.Content>
  </Card>
);

const AdminStats: React.FC = () => {
  const [activeUsers, setActiveUsers] = useState<number>(0);
  const [approvedDishes, setApprovedDishes] = useState<number>(0);
  const [weeklyPlans, setWeeklyPlans] = useState<number>(0);
  const [shoppingLists, setShoppingLists] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAdminStats = async () => {
      setIsLoading(true);
      setError(null);
      try {
        // --- Fetch Active Users ---
        const usersSnapshot = await getDocs(collection(db, 'users'));
        setActiveUsers(usersSnapshot.size);

        // --- Fetch Approved Dishes ---
        const dishesQuery = query(collection(db, 'dishes'), where('status', '==', 'approved'));
        const dishesSnapshot = await getDocs(dishesQuery);
        setApprovedDishes(dishesSnapshot.size);

        // --- Fetch Weekly Plans ---
        const plansSnapshot = await getDocs(collection(db, 'mealPlans'));
        setWeeklyPlans(plansSnapshot.size);

        // --- Fetch Shopping Lists ---
        const shoppingListsSnapshot = await getDocs(collection(db, 'shoppingLists'));
        setShoppingLists(shoppingListsSnapshot.size);

      } catch (err) {
        console.error("Error fetching admin stats:", err);
        setError("Failed to load statistics.");
        // If using react-native-toast-message:
        // Toast.show({
        //   type: 'error',
        //   text1: 'Erreur',
        //   text2: 'Échec du chargement des statistiques.',
        // });
      } finally {
        setIsLoading(false);
      }
    };

    fetchAdminStats();
  }, []);

  const stats = [
    {
      title: 'Utilisateurs actifs',
      value: isLoading ? '...' : activeUsers.toString(),
      change: '+12%',
      iconName: 'users', // Feather icon name
      color: '#2563eb', // Equivalent to text-blue-600
      bgColor: '#dbeafe' // Equivalent to bg-blue-100
    },
    {
      title: 'Plats approuvés',
      value: isLoading ? '...' : approvedDishes.toString(),
      change: '+18%',
      iconName: 'chef-hat', // Feather icon name (or find closest equivalent)
      color: '#16a34a', // Equivalent to text-green-600
      bgColor: '#dcfce7' // Equivalent to bg-green-100
    },
    {
      title: 'Plannings cette semaine',
      value: isLoading ? '...' : weeklyPlans.toString(),
      change: '+25%',
      iconName: 'calendar', // Feather icon name
      color: '#ea580c', // Equivalent to text-orange-600
      bgColor: '#ffedd5' // Equivalent to bg-orange-100
    },
    {
      title: 'Listes de courses',
      value: isLoading ? '...' : shoppingLists.toString(),
      change: '+31%',
      iconName: 'shopping-cart', // Feather icon name
      color: '#7c3aed', // Equivalent to text-purple-600
      bgColor: '#ede9fe' // Equivalent to bg-purple-100
    }
  ];

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <Text style={styles.errorSubText}>Veuillez vérifier votre connexion et les règles de sécurité Firebase.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0000ff" />
          <Text style={styles.loadingText}>Chargement des statistiques...</Text>
        </View>
      )}
      {!isLoading && stats.map((stat, index) => (
        <StatCard
          key={index}
          title={stat.title}
          value={stat.value}
          change={stat.change}
          iconName={stat.iconName}
          color={stat.color}
          bgColor={stat.bgColor}
        />
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between', // Adjust as needed
    padding: 16,
    gap: 16, // Simulates Tailwind's gap utility
  },
  card: {
    width: '48%', // For two columns on larger screens, adjust as needed
    marginBottom: 16, // Space between cards vertically
    elevation: 2, // Shadow for Android
    shadowColor: '#000', // Shadow for iOS
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    borderRadius: 8,
  },
  cardContent: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  changeText: {
    color: '#16a34a', // Corresponds to text-green-600
    fontSize: 12,
    fontWeight: '500',
    backgroundColor: '#dcfce7', // Corresponds to bg-green-100
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999, // For full rounded corners
  },
  valueText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a202c', // Corresponds to text-gray-900
    marginBottom: 4,
  },
  titleText: {
    fontSize: 14,
    color: '#4a5568', // Corresponds to text-gray-600
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#dc2626', // Red-600
    textAlign: 'center',
    marginBottom: 10,
  },
  errorSubText: {
    fontSize: 14,
    color: '#7f1d1d', // Red-800
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#4a5568',
  },
});

export default AdminStats;