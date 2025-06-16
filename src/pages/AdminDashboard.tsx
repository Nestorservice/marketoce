import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, TextInput } from 'react-native';
import { 
  Users, 
  ChefHat, 
  Settings,
  Database,
  Package,
  Calendar,
  ShoppingCart,
  MapPin,
  BarChart3,
  Search
} from 'lucide-react-native';
import { useLanguage } from '../contexts/LanguageContext';
import Layout from '../components/Layout';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent } from '../components/ui/card';
import AdminStats from '../components/admin/AdminStats';
import UsersManagement from '../components/admin/UsersManagement';
import DishesManagement from '../components/admin/DishesManagement';
import IngredientsManagement from '../components/admin/IngredientsManagement';
import PlanningManagement from '../components/admin/PlanningManagement';
import ShoppingListsManagement from '../components/admin/ShoppingListsManagement';
import StockManagement from '../components/admin/StockManagement';
import GoogleMapsAdmin from '../components/admin/GoogleMapsAdmin';

const AdminDashboard = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('users');
  const [searchTerm, setSearchTerm] = useState('');

  const stats = {
    activeUsers: 156,
    approvedDishes: 89,
    weeklyPlans: 234,
    shoppingLists: 178,
  };

  const [users, setUsers] = useState([
    {
      id: '1',
      name: 'Marie Dupont',
      email: 'marie.dupont@email.com',
      status: 'Actif',
      joined: '2024-01-15',
      dietPreference: 'Végétarien',
      householdSize: 2,
    },
    {
      id: '2',
      name: 'Jean Martin',
      email: 'jean.martin@email.com',
      status: 'Actif',
      joined: '2024-02-20',
      dietPreference: 'Omnivore',
      householdSize: 4,
    },
    {
      id: '3',
      name: 'Sophie Laurent',
      email: 'sophie.laurent@email.com',
      status: 'Inactif',
      joined: '2024-01-05',
      dietPreference: 'Vegan',
      householdSize: 1,
    },
  ]);

  const [markets, setMarkets] = useState([
    {
      id: '1',
      name: 'Marché Saint-Germain',
      address: '4-6 Rue Lobineau, 75006 Paris',
      latitude: 48.8532,
      longitude: 2.3357,
    },
    {
      id: '2',
      name: 'Marché des Enfants Rouges',
      address: '39 Rue de Bretagne, 75003 Paris',
      latitude: 48.8633,
      longitude: 2.3627,
    },
  ]);

  const handleAddMarket = (marketData) => {
    const newMarket = {
      ...marketData,
      id: Date.now().toString(),
    };
    setMarkets([...markets, newMarket]);
  };

  const handleGenerateShoppingList = (userId) => {
    console.log('Generating shopping list for user:', userId);
  };

  const handleDeleteUser = (userId) => {
    console.log('Deleting user:', userId);
    setUsers(users.filter((user) => user.id !== userId));
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'users':
        return (
          <UsersManagement
            users={users}
            onGenerateShoppingList={handleGenerateShoppingList}
            onDeleteUser={handleDeleteUser}
          />
        );
      case 'dishes':
        return <DishesManagement />;
      case 'ingredients':
        return <IngredientsManagement />;
      case 'planning':
        return <PlanningManagement />;
      case 'shopping':
        return <ShoppingListsManagement />;
      case 'stock':
        return <StockManagement />;
      case 'markets':
        return <GoogleMapsAdmin markets={markets} onAddMarket={handleAddMarket} />;
      case 'stats':
        return (
          <Card>
            <CardContent style={styles.cardContent}>
              <Text style={styles.cardTitle}>Statistiques Avancées</Text>
              <Text style={styles.cardText}>Advanced statistics interface in development...</Text>
            </CardContent>
          </Card>
        );
      default:
        return (
          <UsersManagement
            users={users}
            onGenerateShoppingList={handleGenerateShoppingList}
            onDeleteUser={handleDeleteUser}
          />
        );
    }
  };

  return (
    <Layout>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>
              {t('adminDashboard.title')} 🚀
            </Text>
            <Text style={styles.headerSubtitle}>
              {t('adminDashboard.subtitle')}
            </Text>
          </View>
          <View style={styles.headerButtons}>
            <Button variant="secondary" style={styles.headerButton}>
              <Settings size={20} color="#ffffff" style={styles.icon} />
              <Text style={styles.buttonText}>{t('adminDashboard.settings')}</Text>
            </Button>
            <Button variant="secondary" style={styles.headerButton}>
              <Database size={20} color="#ffffff" style={styles.icon} />
              <Text style={styles.buttonText}>{t('adminDashboard.exportData')}</Text>
            </Button>
          </View>
        </View>

        {/* Stats */}
        <AdminStats {...stats} />

        {/* Tab Navigation */}
        <Card style={styles.tabCard}>
          <CardContent style={styles.tabContent}>
            <View style={styles.tabContainer}>
              {[
                { id: 'users', label: t('adminDashboard.users'), icon: Users, activeStyle: styles.tabActiveBlue },
                { id: 'dishes', label: t('adminDashboard.dishes'), icon: ChefHat, activeStyle: styles.tabActiveGreen },
                { id: 'ingredients', label: t('adminDashboard.ingredients'), icon: Package, activeStyle: styles.tabActiveOrange },
                { id: 'planning', label: t('adminDashboard.planning'), icon: Calendar, activeStyle: styles.tabActivePurple },
                { id: 'shopping', label: t('adminDashboard.shoppingLists'), icon: ShoppingCart, activeStyle: styles.tabActiveEmerald },
                { id: 'stock', label: t('adminDashboard.stock'), icon: Database, activeStyle: styles.tabActiveRed },
                { id: 'markets', label: t('adminDashboard.markets'), icon: MapPin, activeStyle: styles.tabActiveIndigo },
                { id: 'stats', label: t('adminDashboard.stats'), icon: BarChart3, activeStyle: styles.tabActiveTeal },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <Button
                    key={tab.id}
                    variant="ghost"
                    onPress={() => setActiveTab(tab.id)}
                    style={[styles.tabButton, activeTab === tab.id && tab.activeStyle]}
                  >
                    <Icon size={20} color={activeTab === tab.id ? tab.activeStyle.color : '#374151'} style={styles.icon} />
                    <Text style={[styles.tabText, activeTab === tab.id && styles.tabTextActive]}>{tab.label}</Text>
                  </Button>
                );
              })}
            </View>
          </CardContent>
        </Card>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View style={styles.searchWrapper}>
            <Search size={20} color="#9ca3af" style={styles.searchIcon} />
            <Input
              placeholder={t('adminDashboard.searchPlaceholder')}
              value={searchTerm}
              onChangeText={setSearchTerm}
              style={styles.searchInput}
            />
          </View>
        </View>

        {/* Active Tab Content */}
        <View style={styles.tabContentWrapper}>
          {renderTabContent()}
        </View>
      </View>
    </Layout>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 32,
  },
  header: {
    backgroundColor: '#059669',
    borderRadius: 16,
    padding: 32,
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
  headerButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 24,
  },
  headerButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 14,
  },
  icon: {
    marginRight: 8,
  },
  tabCard: {
    overflow: 'hidden',
  },
  tabContent: {
    padding: 4,
  },
  tabContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tabButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  tabText: {
    fontSize: 14,
    color: '#374151',
  },
  tabTextActive: {
    fontWeight: '500',
  },
  tabActiveBlue: {
    backgroundColor: '#dbeafe',
    color: '#1e40af',
  },
  tabActiveGreen: {
    backgroundColor: '#dcfce7',
    color: '#15803d',
  },
  tabActiveOrange: {
    backgroundColor: '#ffedd5',
    color: '#c2410c',
  },
  tabActivePurple: {
    backgroundColor: '#f3e8ff',
    color: '#6b21a8',
  },
  tabActiveEmerald: {
    backgroundColor: '#d1fae5',
    color: '#047857',
  },
  tabActiveRed: {
    backgroundColor: '#fee2e2',
    color: '#b91c1c',
  },
  tabActiveIndigo: {
    backgroundColor: '#e0e7ff',
    color: '#3730a3',
  },
  tabActiveTeal: {
    backgroundColor: '#ccfbf1',
    color: '#0f766e',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  searchWrapper: {
    flex: 1,
    maxWidth: 384,
    position: 'relative',
  },
  searchIcon: {
    position: 'absolute',
    left: 12,
    top: '50%',
    transform: [{ translateY: -10 }],
  },
  searchInput: {
    paddingLeft: 40,
  },
  tabContentWrapper: {
    minHeight: 600,
  },
  cardContent: {
    padding: 24,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  cardText: {
    fontSize: 14,
    color: '#4b5563',
  },
});

export default AdminDashboard;