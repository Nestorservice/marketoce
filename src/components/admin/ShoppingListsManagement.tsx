import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  TextInput,
  Alert,
} from 'react-native';
import { Card } from '../ui/card'; // Assuming you have a custom Card component for RN or will create one
import { Button } from '../ui/button'; // Assuming you have a custom Button component for RN or will create one
import { Badge } from '../ui/badge'; // Assuming you have a custom Badge component for RN or will create one
import Icon from 'react-native-vector-icons/Feather'; // Example for icons, you'll need to install this or a similar library
import { Picker } from '@react-native-picker/picker'; // For the select input

import { db } from '../../services/firebase'; // Ensure this path is correct for your Firebase setup
import {
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore';

// Define the icons you need from 'react-native-vector-icons/Feather'
const ShoppingCartIcon = () => <Icon name="shopping-cart" size={20} color="#fff" />;
const UsersIcon = () => <Icon name="users" size={20} color="#fff" />;
const CalculatorIcon = () => <Icon name="calculator" size={20} color="#fff" />;
const TrendingUpIcon = () => <Icon name="trending-up" size={20} color="#fff" />;
const PlusIcon = ({ color = '#fff' }) => <Icon name="plus" size={20} color={color} />;
const DownloadIcon = ({ color = '#000' }) => <Icon name="download" size={20} color={color} />;
const EyeIcon = ({ color = '#000' }) => <Icon name="eye" size={16} color={color} />;
const Trash2Icon = ({ color = '#fff' }) => <Icon name="trash-2" size={16} color={color} />;
const CalendarIcon = ({ color = '#6b7280' }) => <Icon name="calendar" size={16} color={color} />;
const DollarSignIcon = () => <Icon name="dollar-sign" size={20} color="#fff" />;
const PackageIcon = () => <Icon name="package" size={20} color="#fff" />;
const BarChart3Icon = ({ color = '#000' }) => <Icon name="bar-chart-2" size={20} color={color} />; // Using bar-chart-2 as bar-chart-3 might not exist

interface ShoppingListItem {
  ingredientId: string;
  ingredientName: string;
  quantity: number;
  unit: string;
  estimatedPrice: number;
  category: string;
  purchased: boolean;
}

interface ShoppingList {
  id: string; // Firestore document ID
  userId: string;
  userName: string;
  weekStart: string; // Stored as YYYY-MM-DD
  weekEnd: string; // Stored as YYYY-MM-DD
  items: ShoppingListItem[];
  generatedAt: Timestamp; // Changed to Firebase Timestamp
  totalEstimatedCost: number;
  actualCost?: number;
  status: 'generated' | 'sent' | 'shopping' | 'completed';
  householdSize: number;
  dietaryPreferences: string[];
}

const ShoppingListsManagement: React.FC = () => {
  const [shoppingLists, setShoppingLists] = useState<ShoppingList[]>([]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [loading, setLoading] = useState(true);

  // --- Helper for toasts (using Alert for simplicity in RN) ---
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    Alert.alert(
      type.charAt(0).toUpperCase() + type.slice(1), // Capitalize first letter
      message,
      [{ text: 'OK' }]
    );
  };

  // --- Fetching data from Firestore ---
  useEffect(() => {
    const fetchShoppingLists = async () => {
      setLoading(true);
      try {
        const listsCol = collection(db, 'shoppingLists');
        let q = query(listsCol, orderBy('weekStart', 'desc'));

        if (filterStatus) {
          q = query(q, where('status', '==', filterStatus));
        }

        const listSnapshot = await getDocs(q);
        const listsData: ShoppingList[] = listSnapshot.docs.map(doc => {
          const data = doc.data() as Omit<ShoppingList, 'id' | 'generatedAt'> & { generatedAt: Timestamp };
          return {
            id: doc.id,
            ...data,
            generatedAt: data.generatedAt,
          };
        });
        setShoppingLists(listsData);
      } catch (error) {
        console.error('Error fetching shopping lists: ', error);
        showToast('Erreur lors du chargement des listes de courses.', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchShoppingLists();
  }, [filterStatus]);

  // Filter lists based on the selected month (client-side as weekStart is string)
  const filteredLists = shoppingLists.filter(list => {
    return list.weekStart.startsWith(selectedMonth);
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'generated':
        return styles.badgeBlue;
      case 'sent':
        return styles.badgeYellow;
      case 'shopping':
        return styles.badgeOrange;
      case 'completed':
        return styles.badgeGreen;
      default:
        return styles.badgeGray;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'generated':
        return 'Générée';
      case 'sent':
        return 'Envoyée';
      case 'shopping':
        return 'En cours';
      case 'completed':
        return 'Terminée';
      default:
        return status;
    }
  };

  // Advanced calculations
  const monthlyStats = {
    totalLists: filteredLists.length,
    totalEstimatedCost: filteredLists.reduce((sum, list) => sum + list.totalEstimatedCost, 0),
    totalActualCost: filteredLists.reduce((sum, list) => sum + (list.actualCost || 0), 0),
    averageHouseholdSize:
      Math.round(
        filteredLists.reduce((sum, list) => sum + list.householdSize, 0) / filteredLists.length || 0
      ),
    completedLists: filteredLists.filter(list => list.status === 'completed').length,
    savingsRate: 0,
  };

  monthlyStats.savingsRate =
    monthlyStats.totalEstimatedCost > 0
      ? Math.round(
          ((monthlyStats.totalEstimatedCost - monthlyStats.totalActualCost) /
            monthlyStats.totalEstimatedCost) *
            100
        )
      : 0;

  const categoryStats = filteredLists.reduce((acc, list) => {
    list.items.forEach(item => {
      if (!acc[item.category]) {
        acc[item.category] = { totalCost: 0, itemCount: 0 };
      }
      acc[item.category].totalCost += item.estimatedPrice;
      acc[item.category].itemCount += 1;
    });
    return acc;
  }, {} as Record<string, { totalCost: number; itemCount: number }>);

  // --- Generate all lists (simulated and added to Firestore) ---
  const generateAllLists = async () => {
    showToast('Génération automatique des listes pour tous les utilisateurs (simulé)...');
    try {
        const newShoppingList: Omit<ShoppingList, 'id'> = {
            userId: 'user-simule-123',
            userName: 'Nouvel Utilisateur',
            weekStart: '2024-06-17', // Example new dates
            weekEnd: '2024-06-23',
            householdSize: 3,
            dietaryPreferences: ['Standard', 'Sans gluten'],
            totalEstimatedCost: 110.00,
            generatedAt: Timestamp.now(),
            status: 'generated',
            items: [
                {
                    ingredientId: 'item1',
                    ingredientName: 'Riz Basmati',
                    quantity: 1,
                    unit: 'kg',
                    estimatedPrice: 3.50,
                    category: 'Épicerie',
                    purchased: false,
                },
                {
                    ingredientId: 'item2',
                    ingredientName: 'Poivrons',
                    quantity: 3,
                    unit: 'unités',
                    estimatedPrice: 4.80,
                    category: 'Fruits & Légumes',
                    purchased: false,
                },
            ],
        };
        const docRef = await addDoc(collection(db, 'shoppingLists'), newShoppingList);
        setShoppingLists(prev => [...prev, { id: docRef.id, ...newShoppingList }]);
        showToast('Nouvelle liste de courses générée et ajoutée !', 'success');
    } catch (error) {
        console.error('Error generating shopping list: ', error);
        showToast('Erreur lors de la génération automatique des listes.', 'error');
    }
  };

  const exportMonthlyReport = () => {
    showToast('Exportation du rapport mensuel...');
    // Implement actual export logic here, e.g., generate CSV/PDF from filteredLists
  };

  const viewListDetails = (listId: string) => {
    showToast(`Affichage des détails de la liste ${listId}`);
    // In a real app, you'd navigate to a detail page or open a modal
  };

  // --- Delete a shopping list from Firestore ---
  const deleteList = async (listId: string) => {
    try {
      await deleteDoc(doc(db, 'shoppingLists', listId));
      setShoppingLists(prev => prev.filter(list => list.id !== listId));
      showToast('Liste supprimée avec succès', 'success');
    } catch (error) {
      console.error('Error deleting shopping list: ', error);
      showToast('Erreur lors de la suppression de la liste.', 'error');
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text style={styles.loadingText}>Chargement des listes de courses...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Gestion des Listes de Courses</Text>
          <Text style={styles.headerSubtitle}>Génération et suivi des listes avec calculs avancés</Text>
        </View>
        <View style={styles.headerButtons}>
          <Button onPress={generateAllLists} style={styles.generateButton}>
            <PlusIcon color="#fff" />
            <Text style={styles.buttonText}>Générer Toutes</Text>
          </Button>
          <Button onPress={exportMonthlyReport} style={styles.reportButton}>
            <DownloadIcon color="#000" />
            <Text style={styles.reportButtonText}>Rapport Mensuel</Text>
          </Button>
        </View>
      </View>

      {/* Statistiques principales */}
      <View style={styles.statsGrid}>
        <Card style={[styles.statCard, styles.bgBlue]}>
          <View style={styles.statContent}>
            <View>
              <Text style={styles.statLabel}>Listes totales</Text>
              <Text style={styles.statValue}>{monthlyStats.totalLists}</Text>
            </View>
            <ShoppingCartIcon />
          </View>
        </Card>

        <Card style={[styles.statCard, styles.bgGreen]}>
          <View style={styles.statContent}>
            <View>
              <Text style={styles.statLabel}>Terminées</Text>
              <Text style={styles.statValue}>{monthlyStats.completedLists}</Text>
            </View>
            <PackageIcon />
          </View>
        </Card>

        <Card style={[styles.statCard, styles.bgOrange]}>
          <View style={styles.statContent}>
            <View>
              <Text style={styles.statLabel}>Coût estimé</Text>
              <Text style={styles.statValue}>{monthlyStats.totalEstimatedCost.toFixed(0)}€</Text>
            </View>
            <CalculatorIcon />
          </View>
        </Card>

        <Card style={[styles.statCard, styles.bgPurple]}>
          <View style={styles.statContent}>
            <View>
              <Text style={styles.statLabel}>Coût réel</Text>
              <Text style={styles.statValue}>{monthlyStats.totalActualCost.toFixed(0)}€</Text>
            </View>
            <DollarSignIcon />
          </View>
        </Card>

        <Card style={[styles.statCard, styles.bgIndigo]}>
          <View style={styles.statContent}>
            <View>
              <Text style={styles.statLabel}>Foyer moyen</Text>
              <Text style={styles.statValue}>{monthlyStats.averageHouseholdSize}</Text>
            </View>
            <UsersIcon />
          </View>
        </Card>

        <Card style={[styles.statCard, styles.bgTeal]}>
          <View style={styles.statContent}>
            <View>
              <Text style={styles.statLabel}>Économies</Text>
              <Text style={styles.statValue}>{monthlyStats.savingsRate}%</Text>
            </View>
            <TrendingUpIcon />
          </View>
        </Card>
      </View>

      {/* Statistiques par catégorie */}
      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <BarChart3Icon color="#000" />
          <Text style={styles.cardTitle}>Répartition par Catégorie</Text>
        </View>
        <View style={styles.cardContent}>
          <View style={styles.categoryGrid}>
            {Object.entries(categoryStats).map(([category, stats]) => (
              <View key={category} style={styles.categoryItem}>
                <Text style={styles.categoryTitle}>{category}</Text>
                <View style={styles.categoryDetail}>
                  <Text style={styles.categoryText}>Articles:</Text>
                  <Text style={styles.categoryValue}>{stats.itemCount}</Text>
                </View>
                <View style={styles.categoryDetail}>
                  <Text style={styles.categoryText}>Coût total:</Text>
                  <Text style={styles.categoryValue}>{stats.totalCost.toFixed(2)}€</Text>
                </View>
                <View style={styles.categoryDetail}>
                  <Text style={styles.categoryText}>Coût moyen:</Text>
                  <Text style={styles.categoryValue}>
                    {(stats.totalCost / stats.itemCount).toFixed(2)}€
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </Card>

      {/* Filtres */}
      <Card style={styles.card}>
        <View style={styles.cardContent}>
          <View style={styles.filterContainer}>
            <View>
              <Text style={styles.filterLabel}>Mois</Text>
              {/* For month selection in React Native, you'd typically use a DatePicker component,
                  but for simplicity, we'll use a TextInput with a placeholder for 'YYYY-MM' format.
                  A proper implementation would involve a native date picker. */}
              <TextInput
                style={styles.textInput}
                value={selectedMonth}
                onChangeText={setSelectedMonth}
                placeholder="YYYY-MM"
                keyboardType="numeric" // To encourage numerical input
              />
            </View>

            <View>
              <Text style={styles.filterLabel}>Statut</Text>
              <Picker
                selectedValue={filterStatus}
                onValueChange={(itemValue) => setFilterStatus(itemValue)}
                style={styles.picker}
                itemStyle={styles.pickerItem}
              >
                <Picker.Item label="Tous les statuts" value="" />
                <Picker.Item label="Générée" value="generated" />
                <Picker.Item label="Envoyée" value="sent" />
                <Picker.Item label="En cours" value="shopping" />
                <Picker.Item label="Terminée" value="completed" />
              </Picker>
            </View>
          </View>
        </View>
      </Card>

      {/* Listes de courses */}
      <View style={styles.listsGrid}>
        {filteredLists.map(list => {
          const completionRate =
            list.items.length > 0
              ? Math.round((list.items.filter(item => item.purchased).length / list.items.length) * 100)
              : 0;

          return (
            <Card key={list.id} style={styles.listCard}>
              <View style={styles.listCardHeader}>
                <View>
                  <Text style={styles.listUserName}>{list.userName}</Text>
                  <View style={styles.listInfoRow}>
                    <View style={styles.listInfoItem}>
                      <CalendarIcon />
                      <Text style={styles.listInfoText}>Semaine du {list.weekStart}</Text>
                    </View>
                    <View style={styles.listInfoItem}>
                      <UsersIcon color="#6b7280" />
                      <Text style={styles.listInfoText}>{list.householdSize} pers.</Text>
                    </View>
                  </View>
                </View>
                <Badge style={getStatusColor(list.status)}>
                  <Text style={styles.badgeText}>{getStatusLabel(list.status)}</Text>
                </Badge>
              </View>

              <View style={styles.listCardContent}>
                {/* Préférences alimentaires */}
                <View style={styles.dietaryPreferencesContainer}>
                  {list.dietaryPreferences.map(pref => (
                    <Badge key={pref} style={styles.dietaryBadge}>
                      <Text style={styles.dietaryBadgeText}>{pref}</Text>
                    </Badge>
                  ))}
                </View>

                {/* Progression */}
                <View style={styles.progressBarContainer}>
                  <View style={styles.progressBarTextRow}>
                    <Text style={styles.progressBarLabel}>Progression</Text>
                    <Text style={styles.progressBarLabel}>{completionRate}%</Text>
                  </View>
                  <View style={styles.progressBarBackground}>
                    <View
                      style={[styles.progressBarFill, { width: `${completionRate}%` }]}
                    ></View>
                  </View>
                </View>

                {/* Informations financières */}
                <View style={styles.financialInfoBox}>
                  <View style={styles.financialInfoGrid}>
                    <View>
                      <Text style={styles.financialLabel}>Coût estimé</Text>
                      <Text style={styles.financialValue}>
                        {list.totalEstimatedCost.toFixed(2)}€
                      </Text>
                    </View>
                    {list.actualCost !== undefined && (
                      <View>
                        <Text style={styles.financialLabel}>Coût réel</Text>
                        <Text style={styles.financialValue}>
                          {list.actualCost.toFixed(2)}€
                        </Text>
                        <Text
                          style={[
                            styles.costDifference,
                            list.actualCost > list.totalEstimatedCost ? styles.textRed : styles.textGreen,
                          ]}
                        >
                          {list.actualCost > list.totalEstimatedCost ? '+' : ''}
                          {(
                            ((list.actualCost - list.totalEstimatedCost) / list.totalEstimatedCost) *
                            100
                          ).toFixed(1)}
                          %
                        </Text>
                      </View>
                    )}
                  </View>
                </View>

                {/* Aperçu des articles */}
                <View style={styles.itemsOverviewContainer}>
                  <Text style={styles.itemsOverviewTitle}>Articles ({list.items.length})</Text>
                  <View style={styles.itemsList}>
                    {list.items.slice(0, 3).map((item, index) => (
                      <View key={index} style={styles.itemRow}>
                        <Text style={[styles.itemName, item.purchased && styles.purchasedItem]}>
                          {item.ingredientName} ({item.quantity} {item.unit})
                        </Text>
                        <Text style={styles.itemPrice}>{item.estimatedPrice.toFixed(2)}€</Text>
                      </View>
                    ))}
                    {list.items.length > 3 && (
                      <Text style={styles.moreItemsText}>+{list.items.length - 3} autres articles</Text>
                    )}
                  </View>
                </View>

                {/* Actions */}
                <View style={styles.actionsContainer}>
                  <Button
                    onPress={() => viewListDetails(list.id)}
                    style={styles.detailsButton}
                  >
                    <EyeIcon color="#000" />
                    <Text style={styles.detailsButtonText}>Détails</Text>
                  </Button>
                  <Button onPress={() => deleteList(list.id)} style={styles.deleteButton}>
                    <Trash2Icon color="#fff" />
                  </Button>
                </View>
              </View>
            </Card>
          );
        })}
      </View>

      {filteredLists.length === 0 && (
        <Card style={styles.noListsCard}>
          <View style={styles.noListsContent}>
            <ShoppingCartIcon color="#a0aec0" />
            <Text style={styles.noListsTitle}>Aucune liste trouvée</Text>
            <Text style={styles.noListsText}>
              Aucune liste de courses ne correspond aux filtres sélectionnés
            </Text>
          </View>
        </Card>
      )}
    </ScrollView>
  );
};

// --- StyleSheet for React Native Styling ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f8fafc', // Corresponds to Tailwind's bg-slate-50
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
  },
  header: {
    flexDirection: 'column',
    marginBottom: 24,
    // For lg:flex-row and lg:items-center lg:justify-between, you'd use responsive styles
    // or adjust based on screen width using Dimensions API or a library like 'react-native-responsive-fontsize'
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a202c', // gray-900
  },
  headerSubtitle: {
    color: '#4a5568', // gray-600
    marginTop: 4,
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 12, // gap-3
    marginTop: 16, // For larger screens, this would be adjusted
  },
  generateButton: {
    backgroundColor: '#047857', // emerald-600
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  reportButton: {
    backgroundColor: '#fff',
    borderColor: '#e2e8f0', // gray-300 for outline
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  buttonText: {
    color: '#fff',
    marginLeft: 8,
    fontWeight: '600',
  },
  reportButtonText: {
    color: '#000',
    marginLeft: 8,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 16, // gap-4
  },
  statCard: {
    width: '48%', // For 2 columns on small screens
    // Adjust for larger screens with media queries or responsive hooks if needed
    // e.g., using Dimensions.get('window').width
    padding: 16,
    borderRadius: 8,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  bgBlue: {
    backgroundColor: '#3b82f6', // blue-500
  },
  bgGreen: {
    backgroundColor: '#10b981', // green-500
  },
  bgOrange: {
    backgroundColor: '#f97316', // orange-500
  },
  bgPurple: {
    backgroundColor: '#8b5cf6', // purple-500
  },
  bgIndigo: {
    backgroundColor: '#6366f1', // indigo-500
  },
  bgTeal: {
    backgroundColor: '#14b8a6', // teal-500
  },
  statContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statLabel: {
    color: 'rgba(255,255,255,0.8)', // blue-100, green-100, etc.
    fontSize: 14,
  },
  statValue: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  card: {
    marginBottom: 24,
    borderRadius: 8,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8, // gap-2
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9', // slate-100
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a202c', // gray-900
  },
  cardContent: {
    padding: 16,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    justifyContent: 'space-between',
  },
  categoryItem: {
    backgroundColor: '#f8fafc', // gray-50
    borderRadius: 8,
    padding: 16,
    width: '48%', // For 2 columns on small screens
    // Adjust for 3 columns on larger screens
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1a202c', // gray-900
    marginBottom: 8,
  },
  categoryDetail: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  categoryText: {
    fontSize: 14,
  },
  categoryValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  filterContainer: {
    flexDirection: 'column',
    gap: 16, // gap-4
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#4a5568', // gray-700
    marginBottom: 4,
  },
  textInput: {
    borderColor: '#cbd5e0', // gray-300
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#fff',
  },
  picker: {
    borderColor: '#cbd5e0', // gray-300
    borderWidth: 1,
    borderRadius: 6,
    backgroundColor: '#fff',
    height: 50, // Standard height for Picker
  },
  pickerItem: {
    fontSize: 16,
    color: '#1a202c', // gray-900
  },
  listsGrid: {
    flexDirection: 'column', // Stacks cards vertically
    gap: 24, // gap-6
  },
  listCard: {
    borderRadius: 8,
    backgroundColor: '#fff',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  listCardHeader: {
    backgroundColor: '#f8fafc', // slate-50
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9', // slate-100
  },
  listUserName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a202c',
  },
  listInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16, // gap-4
    marginTop: 4,
  },
  listInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  listInfoText: {
    fontSize: 14,
    color: '#4a5568', // gray-600
  },
  badgeBlue: {
    backgroundColor: '#eff6ff', // blue-100
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  badgeYellow: {
    backgroundColor: '#fefce8', // yellow-100
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  badgeOrange: {
    backgroundColor: '#fff7ed', // orange-100
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  badgeGreen: {
    backgroundColor: '#ecfdf5', // green-100
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  badgeGray: {
    backgroundColor: '#f7fafc', // gray-100
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1a202c', // Adjust based on badge background for better contrast
  },
  listCardContent: {
    padding: 24, // p-6
  },
  dietaryPreferencesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4, // gap-1
    marginBottom: 16,
  },
  dietaryBadge: {
    borderColor: '#e2e8f0', // outline
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  dietaryBadgeText: {
    fontSize: 12,
    color: '#4a5568', // text-xs
  },
  progressBarContainer: {
    marginBottom: 16,
  },
  progressBarTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  progressBarLabel: {
    fontSize: 14,
    color: '#4a5568', // gray-600
  },
  progressBarBackground: {
    width: '100%',
    backgroundColor: '#e2e8f0', // gray-200
    borderRadius: 9999, // rounded-full
    height: 8, // h-2
  },
  progressBarFill: {
    backgroundColor: '#047857', // emerald-600
    height: 8,
    borderRadius: 9999,
  },
  financialInfoBox: {
    backgroundColor: '#f8fafc', // gray-50
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  financialInfoGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between', // Mimics grid-cols-2
    gap: 16, // gap-4
  },
  financialLabel: {
    color: '#4a5568', // gray-600
    fontSize: 14,
  },
  financialValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a202c', // gray-900
  },
  costDifference: {
    fontSize: 12,
  },
  textRed: {
    color: '#dc2626', // red-600
  },
  textGreen: {
    color: '#047857', // green-600
  },
  itemsOverviewContainer: {
    marginBottom: 16,
  },
  itemsOverviewTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1a202c', // gray-900
    marginBottom: 8,
  },
  itemsList: {
    maxHeight: 128, // max-h-32
    overflow: 'hidden', // simulates overflow-y-auto
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  itemName: {
    fontSize: 14,
  },
  purchasedItem: {
    textDecorationLine: 'line-through',
    color: '#6b7280', // gray-500
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '500',
  },
  moreItemsText: {
    fontSize: 12,
    color: '#6b7280', // gray-500
    marginTop: 4,
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 8, // gap-2
  },
  detailsButton: {
    flex: 1, // flex-1
    borderColor: '#e2e8f0',
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailsButtonText: {
    marginLeft: 4,
    color: '#000',
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#ef4444', // destructive red
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noListsCard: {
    borderRadius: 8,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  noListsContent: {
    textAlign: 'center',
    paddingVertical: 48, // py-12
    alignItems: 'center',
  },
  noListsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a202c', // gray-900
    marginBottom: 8,
  },
  noListsText: {
    color: '#4a5568', // gray-600
  },
});

export default ShoppingListsManagement;