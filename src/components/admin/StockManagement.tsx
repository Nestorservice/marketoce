import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert as RNAlert, // Renommé pour éviter le conflit avec Alert de Lucide
} from 'react-native';
import { Picker } from '@react-native-picker/picker'; // Pour les sélecteurs de filtre
import Icon from 'react-native-vector-icons/Feather'; // Exemple de bibliothèque d'icônes pour RN
import Toast from 'react-native-toast-message'; // Exemple de bibliothèque de toasts pour RN

import { db } from '../../services/firebase'; // L'import Firebase reste le même
import { collection, onSnapshot, doc, updateDoc } from 'firebase/firestore';

// Interface StockItem reste la même
interface StockItem {
  id: string;
  name: string;
  category: string;
  currentStock: number;
  minStock: number;
  maxStock: number;
  unit: string;
  cost: number;
  supplier: string;
  lastRestocked: string; // Stored as 'YYYY-MM-DD'
  weeklyConsumption: number;
  monthlyConsumption: number;
  stockValue: number;
  expirationDate?: string; // Stored as 'YYYY-MM-DD'
  status: 'optimal' | 'low' | 'critical' | 'overstocked';
}

const StockManagement: React.FC = () => {
  const [stockItems, setStockItems] = useState<StockItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [filterCategory, setFilterCategory] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('name');

  // Les fonctions de logique comme calculateStatus restent identiques
  const calculateStatus = (currentStock: number, minStock: number, maxStock: number): StockItem['status'] => {
    if (currentStock <= 0) return 'critical';
    if (currentStock <= minStock) return 'low';
    if (currentStock > maxStock) return 'overstocked';
    return 'optimal';
  };

  // La récupération des données Firestore reste la même
  useEffect(() => {
    const stockCollectionRef = collection(db, 'stockItems');
    const unsubscribe = onSnapshot(
      stockCollectionRef,
      (snapshot) => {
        const items: StockItem[] = snapshot.docs.map((doc) => {
          const data = doc.data();
          const status = calculateStatus(data.currentStock, data.minStock, data.maxStock);
          return {
            id: doc.id,
            name: data.name,
            category: data.category,
            currentStock: data.currentStock,
            minStock: data.minStock,
            maxStock: data.maxStock,
            unit: data.unit,
            cost: data.cost,
            supplier: data.supplier,
            lastRestocked: data.lastRestocked,
            weeklyConsumption: data.weeklyConsumption,
            monthlyConsumption: data.monthlyConsumption,
            stockValue: parseFloat((data.currentStock * data.cost).toFixed(2)),
            expirationDate: data.expirationDate || undefined,
            status: status,
          };
        });
        setStockItems(items);
        setLoading(false);
      },
      (err) => {
        console.error('Error fetching stock items:', err);
        setError('Failed to load stock data.');
        setLoading(false);
        Toast.show({
          type: 'error',
          text1: 'Erreur',
          text2: 'Erreur lors du chargement des stocks.',
        });
      }
    );
    return () => unsubscribe();
  }, []);

  // Les fonctions pour obtenir la couleur, l'icône et le label du statut doivent être adaptées
  // pour retourner des styles React Native et des noms d'icônes compatibles.
  const getStatusColor = useCallback((status: string) => {
    switch (status) {
      case 'optimal': return styles.badgeGreen;
      case 'low': return styles.badgeYellow;
      case 'critical': return styles.badgeRed;
      case 'overstocked': return styles.badgeBlue;
      default: return styles.badgeGray;
    }
  }, []);

  const getStatusIconName = useCallback((status: string) => {
    // Utilisation des noms d'icônes de 'react-native-vector-icons/Feather'
    switch (status) {
      case 'optimal': return 'trending-up';
      case 'low': return 'trending-down';
      case 'critical': return 'alert-triangle';
      case 'overstocked': return 'package';
      default: return 'package';
    }
  }, []);

  const getStatusLabel = useCallback((status: string) => {
    switch (status) {
      case 'optimal': return 'Optimal';
      case 'low': return 'Stock bas';
      case 'critical': return 'Critique';
      case 'overstocked': return 'Surstock';
      default: return status;
    }
  }, []);

  const filteredItems = stockItems
    .filter(item => {
      const matchesCategory = !filterCategory || item.category === filterCategory;
      const matchesStatus = !filterStatus || item.status === filterStatus;
      return matchesCategory && matchesStatus;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'stock': return a.currentStock - b.currentStock;
        case 'consumption': return b.weeklyConsumption - a.weeklyConsumption;
        case 'value': return b.stockValue - a.stockValue;
        default: return a.name.localeCompare(b.name);
      }
    });

  const categories = Array.from(new Set(stockItems.map(item => item.category)));

  const stockStats = {
    totalItems: stockItems.length,
    criticalItems: stockItems.filter(item => item.status === 'critical').length,
    lowStockItems: stockItems.filter(item => item.status === 'low').length,
    overstockedItems: stockItems.filter(item => item.status === 'overstocked').length,
    totalValue: stockItems.reduce((sum, item) => sum + item.stockValue, 0),
    weeklyConsumption: stockItems.reduce((sum, item) => sum + item.weeklyConsumption * item.cost, 0),
    monthlyConsumption: stockItems.reduce((sum, item) => sum + item.monthlyConsumption * item.cost, 0)
  };

  const alerts = stockItems.filter(item =>
    item.status === 'critical' ||
    item.status === 'low' ||
    (item.expirationDate && new Date(item.expirationDate) <= new Date(Date.now() + 3 * 24 * 60 * 60 * 1000))
  );

  const predictedStockout = stockItems.map(item => {
    const daysUntilStockout = item.weeklyConsumption > 0
      ? Math.floor((item.currentStock / item.weeklyConsumption) * 7)
      : Infinity;
    return { ...item, daysUntilStockout };
  }).filter(item => item.daysUntilStockout <= 7 && item.daysUntilStockout > 0);

  const handleRestock = async (itemId: string, quantity: number) => {
    const itemRef = doc(db, 'stockItems', itemId);
    const itemToUpdate = stockItems.find(item => item.id === itemId);

    if (itemToUpdate) {
      const newCurrentStock = itemToUpdate.currentStock + quantity;
      const newStatus = calculateStatus(newCurrentStock, itemToUpdate.minStock, itemToUpdate.maxStock);
      const newStockValue = parseFloat((newCurrentStock * itemToUpdate.cost).toFixed(2));

      try {
        await updateDoc(itemRef, {
          currentStock: newCurrentStock,
          lastRestocked: new Date().toISOString().split('T')[0],
          stockValue: newStockValue,
          status: newStatus,
        });
        Toast.show({
          type: 'success',
          text1: 'Stock mis à jour',
          text2: `+${quantity} unités pour ${itemToUpdate.name}`,
        });
      } catch (e) {
        console.error('Error updating document: ', e);
        Toast.show({
          type: 'error',
          text1: 'Erreur',
          text2: 'Erreur lors de la mise à jour du stock.',
        });
      }
    }
  };

  const generateRestockOrders = () => {
    const itemsToRestock = stockItems.filter(item => item.status === 'critical' || item.status === 'low');
    if (itemsToRestock.length > 0) {
      Toast.show({
        type: 'success',
        text1: 'Commandes générées',
        text2: `${itemsToRestock.length} commande(s) de réapprovisionnement générée(s)`,
      });
      console.log('Items à commander:', itemsToRestock);
    } else {
      Toast.show({
        type: 'info',
        text1: 'Aucun article',
        text2: 'Aucun article à réapprovisionner.',
      });
    }
  };

  const exportStockReport = () => {
    Toast.show({
      type: 'info',
      text1: 'Exportation',
      text2: 'Exportation du rapport de stock...',
    });
    console.log('Génération du rapport de stock...');
    // Logique d'exportation pour React Native (par exemple, partage de fichier, enregistrement local)
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text style={styles.loadingText}>Chargement des données de stock...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Erreur : {error}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Gestion des Stocks</Text>
          <Text style={styles.headerSubtitle}>Suivi avancé et prédictions intelligentes</Text>
        </View>
        <View style={styles.headerButtons}>
          <TouchableOpacity
            style={styles.buttonPrimary}
            onPress={generateRestockOrders}
          >
            <Icon name="truck" size={20} color="#fff" style={styles.buttonIcon} />
            <Text style={styles.buttonText}>Commander</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.buttonOutline}
            onPress={exportStockReport}
          >
            <Icon name="download" size={20} color="#333" style={styles.buttonIcon} />
            <Text style={styles.buttonTextOutline}>Rapport</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Alertes critiques */}
      {alerts.length > 0 && (
        <View style={[styles.alertCard, styles.alertRedBackground]}>
          <Icon name="alert-triangle" size={18} color="#dc2626" style={styles.alertIcon} />
          <View style={styles.alertDescription}>
            <Text style={styles.alertDescriptionText}>
              <Text style={styles.alertDescriptionTextBold}>{alerts.length} alerte(s) nécessitent votre attention immédiate</Text>
            </Text>
            <View style={styles.alertItemsContainer}>
              {alerts.slice(0, 3).map(item => (
                <Text key={item.id} style={styles.alertItemText}>
                  • {item.name} : {item.status === 'critical' ? 'Stock critique' : 'Stock bas'}
                  {item.expirationDate && new Date(item.expirationDate) <= new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) &&
                    ' - Expire bientôt'
                  }
                </Text>
              ))}
              {alerts.length > 3 && (
                <Text style={styles.alertItemText}>
                  ... et {alerts.length - 3} autre(s)
                </Text>
              )}
            </View>
          </View>
        </View>
      )}

      {/* Statistiques principales */}
      <View style={styles.statsGrid}>
        {/* Chaque Card est remplacée par une View stylisée */}
        <StatCard
          title="Articles totaux"
          value={stockStats.totalItems}
          icon="package"
          colors={['#64748b', '#475569']} // Slate
        />
        <StatCard
          title="Critiques"
          value={stockStats.criticalItems}
          icon="alert-triangle"
          colors={['#ef4444', '#dc2626']} // Red
        />
        <StatCard
          title="Stock bas"
          value={stockStats.lowStockItems}
          icon="trending-down"
          colors={['#eab308', '#d97706']} // Yellow
        />
        <StatCard
          title="Surstock"
          value={stockStats.overstockedItems}
          icon="package"
          colors={['#3b82f6', '#2563eb']} // Blue
        />
        <StatCard
          title="Valeur stock"
          value={`${stockStats.totalValue.toFixed(0)}€`}
          icon="dollar-sign"
          colors={['#22c55e', '#16a34a']} // Green
        />
        <StatCard
          title="Conso. semaine"
          value={`${stockStats.weeklyConsumption.toFixed(0)}€`}
          icon="bar-chart-2" // Feather uses bar-chart-2 or bar-chart
          colors={['#a855f7', '#9333ea']} // Purple
        />
        <StatCard
          title="Conso. mois"
          value={`${stockStats.monthlyConsumption.toFixed(0)}€`}
          icon="calendar"
          colors={['#6366f1', '#4f46e5']} // Indigo
        />
      </View>

      {/* Prédictions de rupture de stock */}
      {predictedStockout.length > 0 && (
        <View style={[styles.card, styles.stockoutCardBackground]}>
          <View style={styles.stockoutCardHeader}>
            <Icon name="bell" size={20} color="#c2410c" style={styles.stockoutHeaderIcon} />
            <Text style={styles.stockoutCardTitle}>Prédictions de Rupture de Stock (7 jours)</Text>
          </View>
          <View style={styles.stockoutItemsGrid}>
            {predictedStockout.map(item => (
              <View key={item.id} style={styles.stockoutItem}>
                <Text style={styles.stockoutItemName}>{item.name}</Text>
                <Text style={styles.stockoutItemText}>Stock actuel : {item.currentStock} {item.unit}</Text>
                <Text style={styles.stockoutItemPrediction}>
                  Rupture prévue dans {item.daysUntilStockout} jour(s)
                </Text>
                <TouchableOpacity
                  style={styles.stockoutButton}
                  onPress={() => handleRestock(item.id, item.maxStock - item.currentStock)}
                >
                  <Text style={styles.stockoutButtonText}>Réapprovisionner</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Filtres et tri */}
      <View style={styles.card}>
        <View style={styles.filtersContainer}>
          {/* Picker pour Catégories */}
          <Picker
            selectedValue={filterCategory}
            onValueChange={(itemValue) => setFilterCategory(itemValue)}
            style={styles.picker}
            itemStyle={styles.pickerItem}
          >
            <Picker.Item label="Toutes les catégories" value="" />
            {categories.map(cat => (
              <Picker.Item key={cat} label={cat} value={cat} />
            ))}
          </Picker>

          {/* Picker pour Statut */}
          <Picker
            selectedValue={filterStatus}
            onValueChange={(itemValue) => setFilterStatus(itemValue)}
            style={styles.picker}
            itemStyle={styles.pickerItem}
          >
            <Picker.Item label="Tous les statuts" value="" />
            <Picker.Item label="Optimal" value="optimal" />
            <Picker.Item label="Stock bas" value="low" />
            <Picker.Item label="Critique" value="critical" />
            <Picker.Item label="Surstock" value="overstocked" />
          </Picker>

          {/* Picker pour Tri */}
          <Picker
            selectedValue={sortBy}
            onValueChange={(itemValue) => setSortBy(itemValue)}
            style={styles.picker}
            itemStyle={styles.pickerItem}
          >
            <Picker.Item label="Trier par nom" value="name" />
            <Picker.Item label="Trier par stock" value="stock" />
            <Picker.Item label="Trier par consommation" value="consumption" />
            <Picker.Item label="Trier par valeur" value="value" />
          </Picker>
        </View>
      </View>

      {/* Tableau des stocks (implémenté avec View et Text) */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Inventaire Détaillé</Text>
        <View style={styles.tableHeader}>
          <Text style={styles.tableHeaderText}>Article</Text>
          <Text style={styles.tableHeaderText}>Catégorie</Text>
          <Text style={styles.tableHeaderText}>Stock</Text>
          <Text style={styles.tableHeaderText}>Statut</Text>
          <Text style={styles.tableHeaderText}>Conso.</Text>
          <Text style={styles.tableHeaderText}>Valeur</Text>
          <Text style={styles.tableHeaderText}>Fournisseur</Text>
          <Text style={styles.tableHeaderText}>Actions</Text>
        </View>
        {filteredItems.map(item => (
          <View key={item.id} style={styles.tableRow}>
            <View style={styles.tableCell}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemMeta}>Min: {item.minStock} | Max: {item.maxStock}</Text>
              {item.expirationDate && (
                <Text style={styles.itemExpiration}>
                  Expire: {new Date(item.expirationDate).toLocaleDateString('fr-FR')}
                </Text>
              )}
            </View>
            <View style={styles.tableCell}>
              <View style={styles.badgeOutline}>
                <Text style={styles.badgeOutlineText}>{item.category}</Text>
              </View>
            </View>
            <View style={styles.tableCell}>
              <View style={styles.stockInfo}>
                <Text style={[
                  styles.stockText,
                  item.status === 'critical' && styles.textRed,
                  item.status === 'low' && styles.textYellow,
                ]}>
                  {item.currentStock} {item.unit}
                </Text>
                <View style={styles.progressBarBackground}>
                  <View
                    style={[
                      styles.progressBarFill,
                      item.status === 'critical' && styles.bgRed,
                      item.status === 'low' && styles.bgYellow,
                      item.status === 'optimal' && styles.bgGreen,
                      { width: `${Math.min((item.currentStock / item.maxStock) * 100, 100)}%` }
                    ]}
                  />
                </View>
              </View>
            </View>
            <View style={styles.tableCell}>
              <View style={[styles.badge, getStatusColor(item.status)]}>
                <Icon name={getStatusIconName(item.status)} size={16} color={
                  item.status === 'optimal' ? '#15803d' :
                  item.status === 'low' ? '#a16207' :
                  item.status === 'critical' ? '#b91c1c' :
                  item.status === 'overstocked' ? '#1d4ed8' : '#333'
                } style={styles.badgeIcon} />
                <Text style={[styles.badgeText,
                  item.status === 'optimal' && styles.textGreen,
                  item.status === 'low' && styles.textYellowDark,
                  item.status === 'critical' && styles.textRedDark,
                  item.status === 'overstocked' && styles.textBlueDark,
                ]}>{getStatusLabel(item.status)}</Text>
              </View>
            </View>
            <View style={styles.tableCell}>
              <Text style={styles.consumptionText}>{item.weeklyConsumption} {item.unit}/sem</Text>
              <Text style={styles.consumptionMeta}>{item.monthlyConsumption} {item.unit}/mois</Text>
            </View>
            <View style={styles.tableCell}>
              <Text style={styles.valueText}>{item.stockValue.toFixed(2)}€</Text>
              <Text style={styles.valueMeta}>{item.cost}€/{item.unit}</Text>
            </View>
            <View style={styles.tableCell}>
              <Text style={styles.supplierText}>{item.supplier}</Text>
              <Text style={styles.supplierMeta}>
                Dernier : {new Date(item.lastRestocked).toLocaleDateString('fr-FR')}
              </Text>
            </View>
            <View style={styles.tableCell}>
              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={styles.actionButtonOutline}
                  onPress={() => handleRestock(item.id, 10)}
                >
                  <Icon name="refresh-cw" size={18} color="#333" />
                </TouchableOpacity>
                {(item.status === 'critical' || item.status === 'low') && (
                  <TouchableOpacity
                    style={styles.actionButtonPrimary}
                    onPress={() => handleRestock(item.id, item.maxStock - item.currentStock)}
                  >
                    <Icon name="truck" size={18} color="#fff" />
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        ))}
      </View>
      <Toast config={toastConfig} />
    </ScrollView>
  );
};

// Composant pour les cartes de statistiques
const StatCard: React.FC<{ title: string; value: string | number; icon: string; colors: string[] }> = ({ title, value, icon, colors }) => (
  <View style={[styles.statCard, { backgroundColor: colors[0] }]}>
    <View style={styles.statCardContent}>
      <View>
        <Text style={styles.statCardTitle}>{title}</Text>
        <Text style={styles.statCardValue}>{value}</Text>
      </View>
      <Icon name={icon} size={24} color={colors[1]} />
    </View>
  </View>
);

// Styles React Native
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f8f8f8',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#333',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: 'red',
    textAlign: 'center',
  },
  header: {
    flexDirection: 'column',
    marginBottom: 24,
    gap: 16,
    // Pour gérer le flex-row sur grand écran, tu devrais utiliser un Media Query ou Dimensions API
    // Ou simplement laisser en colonne pour mobile
    '@media (min-width: 768px)': { // Exemple de pseudo-media query (non fonctionnel directement)
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    }
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a202c',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#4a5568',
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  buttonPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ea580c', // bg-orange-600
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  buttonOutline: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#e2e8f0',
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  buttonIcon: {
    marginRight: 8,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  buttonTextOutline: {
    color: '#333',
    fontWeight: '600',
    fontSize: 16,
  },
  alertCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  alertRedBackground: {
    borderColor: '#fecaca', // border-red-200
    backgroundColor: '#fef2f2', // bg-red-50
  },
  alertIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  alertDescription: {
    flex: 1,
  },
  alertDescriptionText: {
    fontSize: 14,
    color: '#b91c1c', // text-red-700
  },
  alertDescriptionTextBold: {
    fontWeight: '600',
    color: '#991b1b', // text-red-800
  },
  alertItemsContainer: {
    marginTop: 8,
    gap: 4,
  },
  alertItemText: {
    fontSize: 14,
    color: '#b91c1c', // text-red-700
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between', // Pour répartir les cartes
    marginBottom: 24,
    gap: 16, // Espacement entre les éléments
  },
  statCard: {
    width: '48%', // Deux colonnes pour les écrans plus petits
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
    // Pour les écrans plus larges, tu peux ajuster la largeur
    '@media (min-width: 768px)': {
        width: '23%', // 4 colonnes
    },
    '@media (min-width: 1200px)': {
        width: '13.5%', // 7 colonnes
    }
  },
  statCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statCardTitle: {
    color: '#f8fafc', // text-slate-100, red-100, etc.
    fontSize: 12,
  },
  statCardValue: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 4,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
    marginBottom: 24,
  },
  stockoutCardBackground: {
    borderColor: '#fed7aa', // border-orange-200
    backgroundColor: '#fff7ed', // bg-orange-50
  },
  stockoutCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffedd5', // bg-orange-100
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  stockoutHeaderIcon: {
    marginRight: 8,
  },
  stockoutCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#c2410c', // text-orange-800
  },
  stockoutItemsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16, // Espacement entre les éléments
  },
  stockoutItem: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#fed7aa', // border-orange-200
    width: '100%', // Pour mobile
    '@media (min-width: 600px)': {
        width: '48%', // Deux colonnes
    },
    '@media (min-width: 900px)': {
        width: '31%', // Trois colonnes
    }
  },
  stockoutItemName: {
    fontWeight: '600',
    color: '#1a202c',
    marginBottom: 4,
  },
  stockoutItemText: {
    fontSize: 14,
    color: '#4a5568',
    marginBottom: 4,
  },
  stockoutItemPrediction: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ea580c', // text-orange-600
    marginBottom: 8,
  },
  stockoutButton: {
    backgroundColor: '#ea580c', // bg-orange-600
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  stockoutButtonText: {
    color: '#fff',
    fontWeight: '500',
    fontSize: 14,
  },
  filtersContainer: {
    flexDirection: 'column',
    gap: 16,
    // Pour gérer le flex-row sur grand écran
    '@media (min-width: 768px)': {
        flexDirection: 'row',
    }
  },
  picker: {
    height: 50,
    width: '100%',
    borderColor: '#cbd5e0',
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  pickerItem: {
    fontSize: 16,
    color: '#333',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 16,
  },
  tableHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    paddingBottom: 12,
    marginBottom: 8,
  },
  tableHeaderText: {
    flex: 1, // Pour répartir l'espace
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'left',
    paddingHorizontal: 4,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#f8f8f8', // lighter border for rows
    paddingVertical: 12,
    alignItems: 'center',
  },
  tableCell: {
    flex: 1,
    paddingHorizontal: 4,
  },
  itemName: {
    fontWeight: '500',
    color: '#1a202c',
  },
  itemMeta: {
    fontSize: 12,
    color: '#718096',
  },
  itemExpiration: {
    fontSize: 12,
    color: '#ea580c', // orange-600
    marginTop: 4,
  },
  badgeOutline: {
    borderColor: '#e2e8f0',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 4,
    paddingHorizontal: 8,
    alignSelf: 'flex-start',
  },
  badgeOutlineText: {
    fontSize: 12,
    color: '#333',
    fontWeight: '500',
  },
  stockInfo: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  stockText: {
    fontWeight: '500',
    color: '#1a202c',
    marginBottom: 4,
  },
  progressBarBackground: {
    width: 64, // w-16
    backgroundColor: '#e2e8f0', // bg-gray-200
    borderRadius: 9999, // rounded-full
    height: 8, // h-2
  },
  progressBarFill: {
    height: 8, // h-2
    borderRadius: 9999, // rounded-full
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingVertical: 4,
    paddingHorizontal: 8,
    alignSelf: 'flex-start',
  },
  badgeIcon: {
    marginRight: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  badgeGreen: {
    backgroundColor: '#d1fae5', // bg-green-100
  },
  badgeYellow: {
    backgroundColor: '#fefcbf', // bg-yellow-100
  },
  badgeRed: {
    backgroundColor: '#fee2e2', // bg-red-100
  },
  badgeBlue: {
    backgroundColor: '#dbeafe', // bg-blue-100
  },
  badgeGray: {
    backgroundColor: '#e2e8f0', // bg-gray-100
  },
  textGreen: { color: '#15803d' }, // text-green-800
  textYellowDark: { color: '#a16207' }, // text-yellow-800
  textRedDark: { color: '#991b1b' }, // text-red-800
  textBlueDark: { color: '#1d4ed8' }, // text-blue-800
  textRed: { color: '#dc2626' }, // text-red-600
  textYellow: { color: '#eab308' }, // text-yellow-600
  bgRed: { backgroundColor: '#ef4444' }, // bg-red-500
  bgYellow: { backgroundColor: '#eab308' }, // bg-yellow-500
  bgGreen: { backgroundColor: '#22c55e' }, // bg-green-500
  consumptionText: {
    fontSize: 14,
    color: '#1a202c',
  },
  consumptionMeta: {
    fontSize: 12,
    color: '#718096',
  },
  valueText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1a202c',
  },
  valueMeta: {
    fontSize: 12,
    color: '#718096',
  },
  supplierText: {
    fontSize: 14,
    color: '#1a202c',
  },
  supplierMeta: {
    fontSize: 12,
    color: '#718096',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButtonOutline: {
    borderColor: '#e2e8f0',
    borderWidth: 1,
    borderRadius: 6,
    padding: 8,
  },
  actionButtonPrimary: {
    backgroundColor: '#ea580c', // bg-orange-600
    borderRadius: 6,
    padding: 8,
  },
});

// Configuration des toasts pour react-native-toast-message
const toastConfig = {
    /*
      Vous pouvez définir des types personnalisés ici, par exemple:
      success: (props) => (
        <BaseToast
          {...props}
          style={{ borderLeftColor: 'pink' }}
          contentContainerStyle={{ paddingHorizontal: 15 }}
          text1Style={{
            fontSize: 15,
            fontWeight: '400'
          }}
        />
      ),
    */
};

export default StockManagement;