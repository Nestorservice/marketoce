import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import Layout from '../components/Layout';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Checkbox } from '../components/ui/checkbox';
import { Badge } from '../components/ui/badge';
import {
  ShoppingCart,
  Plus,
  Download,
  Calendar,
  Package,
  DollarSign,
  Clock,
  Users,
  CheckCircle2,
  Trash2,
} from 'lucide-react-native';
import { toast } from '../components/ui/use-toast';
import { db, collection, addDoc, doc, updateDoc, deleteDoc, onSnapshot } from '../services/firebase';

const ListeDeCourses = () => {
  const [shoppingLists, setShoppingLists] = useState([]);

  const shoppingListsCollectionRef = collection(db, 'shoppingLists');

  useEffect(() => {
    const unsubscribe = onSnapshot(
      shoppingListsCollectionRef,
      (snapshot) => {
        const fetchedLists = snapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            name: data.name || 'Unknown Name',
            startDate: data.startDate || '',
            endDate: data.endDate || '',
            householdSize: data.householdSize || 0,
            estimatedBudget: data.estimatedBudget || 0,
            estimatedTime: data.estimatedTime || 0,
            items: Array.isArray(data.items) ? data.items : [],
          };
        });
        setShoppingLists(fetchedLists);
      },
      (error) => {
        console.error('Error loading shopping lists:', error);
        toast({
          title: 'Error',
          description: 'Unable to load shopping lists. Check Firestore permissions.',
        });
      }
    );

    return () => unsubscribe();
  }, []);

  const generateSmartShoppingList = async () => {
    toast({
      title: 'Info',
      description: 'Generating a new shopping list...',
    });
    try {
      const newId = Date.now().toString();
      const currentDate = new Date().toISOString().split('T')[0];
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 7);
      const futureDateStr = futureDate.toISOString().split('T')[0];

      const newShoppingList = {
        name: `Generated List - ${currentDate}`,
        startDate: currentDate,
        endDate: futureDateStr,
        householdSize: 3,
        estimatedBudget: 100.0,
        estimatedTime: 50,
        items: [
          { id: `${newId}-item1`, name: 'Apples', quantity: 1, unit: 'kg', category: 'Fruits & Vegetables', estimatedPrice: 3.5, purchased: false },
          { id: `${newId}-item2`, name: 'Bread', quantity: 2, unit: 'unit', category: 'Bakery', estimatedPrice: 2.0, purchased: false },
          { id: `${newId}-item3`, name: 'Cheese', quantity: 200, unit: 'g', category: 'Dairy', estimatedPrice: 4.8, purchased: false },
        ],
      };

      await addDoc(shoppingListsCollectionRef, newShoppingList);
      toast({
        title: 'Success',
        description: 'New shopping list generated and added!',
      });
    } catch (error) {
      console.error('Error generating list:', error);
      toast({
        title: 'Error',
        description: 'Error generating the list.',
      });
    }
  };

  const deleteShoppingList = async (listId) => {
    try {
      await deleteDoc(doc(db, 'shoppingLists', listId));
      toast({
        title: 'Success',
        description: 'Shopping list deleted!',
      });
    } catch (error) {
      console.error('Error deleting list:', error);
      toast({
        title: 'Error',
        description: 'Error deleting the list.',
      });
    }
  };

  const toggleItemPurchased = async (listId, itemId) => {
    try {
      const listToUpdate = shoppingLists.find((list) => list.id === listId);

      if (listToUpdate && Array.isArray(listToUpdate.items)) {
        const updatedItems = listToUpdate.items.map((item) =>
          item.id === itemId ? { ...item, purchased: !item.purchased } : item
        );

        await updateDoc(doc(db, 'shoppingLists', listId), { items: updatedItems });
        toast({
          title: 'Success',
          description: 'Item updated!',
        });
      } else {
        console.warn(`List or items not found for listId: ${listId}`);
        toast({
          title: 'Error',
          description: 'List or items not found for update.',
        });
      }
    } catch (error) {
      console.error('Error updating item:', error);
      toast({
        title: 'Error',
        description: 'Error updating the item.',
      });
    }
  };

  const exportToPDF = (list) => {
    toast({
      title: 'Info',
      description: 'Exporting to PDF...',
    });
  };

  const groupItemsByCategory = (items) => {
    if (!Array.isArray(items)) {
      return {};
    }
    return items.reduce((acc, item) => {
      if (!acc[item.category]) {
        acc[item.category] = [];
      }
      acc[item.category].push(item);
      return acc;
    }, {});
  };

  return (
    <Layout>
      <ScrollView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Shopping Lists</Text>
            <Text style={styles.headerSubtitle}>Manage your shopping smartly</Text>
          </View>
          <Button onPress={generateSmartShoppingList} style={styles.generateButton}>
            <Plus size={20} color="#ffffff" style={styles.icon} />
            <Text style={styles.buttonText}>Generate New List</Text>
          </Button>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <Card style={styles.statCard}>
            <CardContent style={styles.statContent}>
              <ShoppingCart size={32} color="#3b82f6" />
              <View style={styles.statText}>
                <Text style={styles.statLabel}>Active Lists</Text>
                <Text style={styles.statValue}>{shoppingLists.length}</Text>
              </View>
            </CardContent>
          </Card>
          <Card style={styles.statCard}>
            <CardContent style={styles.statContent}>
              <Package size={32} color="#22c55e" />
              <View style={styles.statText}>
                <Text style={styles.statLabel}>Total Items</Text>
                <Text style={styles.statValue}>
                  {shoppingLists.reduce((total, list) => total + (Array.isArray(list.items) ? list.items.length : 0), 0)}
                </Text>
              </View>
            </CardContent>
          </Card>
          <Card style={styles.statCard}>
            <CardContent style={styles.statContent}>
              <CheckCircle2 size={32} color="#9333ea" />
              <View style={styles.statText}>
                <Text style={styles.statLabel}>Completed</Text>
                <Text style={styles.statValue}>
                  {shoppingLists.reduce(
                    (total, list) => total + (Array.isArray(list.items) ? list.items.filter((item) => item.purchased).length : 0),
                    0
                  )}
                </Text>
              </View>
            </CardContent>
          </Card>
          <Card style={styles.statCard}>
            <CardContent style={styles.statContent}>
              <DollarSign size={32} color="#f97316" />
              <View style={styles.statText}>
                <Text style={styles.statLabel}>Estimated Budget</Text>
                <Text style={styles.statValue}>
                  {shoppingLists.reduce((total, list) => total + list.estimatedBudget, 0).toFixed(2)}€
                </Text>
              </View>
            </CardContent>
          </Card>
        </View>

        {/* Shopping Lists */}
        <View style={styles.listsContainer}>
          {shoppingLists.map((list) => {
            const itemsToDisplay = Array.isArray(list.items) ? list.items : [];
            const purchasedItemsCount = itemsToDisplay.filter((item) => item.purchased).length;
            const progress = itemsToDisplay.length > 0 ? (purchasedItemsCount / itemsToDisplay.length) * 100 : 0;

            return (
              <Card key={list.id} style={styles.listCard}>
                <CardHeader style={styles.listHeader}>
                  <View style={styles.headerContent}>
                    <View>
                      <CardTitle style={styles.listTitle}>
                        <ShoppingCart size={20} color="#374151" style={styles.icon} />
                        <Text>{list.name}</Text>
                      </CardTitle>
                      <View style={styles.listMeta}>
                        <View style={styles.metaItem}>
                          <Calendar size={16} color="#6b7280" />
                          <Text style={styles.metaText}>
                            From {list.startDate} to {list.endDate}
                          </Text>
                        </View>
                        <View style={styles.metaItem}>
                          <Users size={16} color="#6b7280" />
                          <Text style={styles.metaText}>
                            {list.householdSize} person{list.householdSize > 1 ? 's' : ''}
                          </Text>
                        </View>
                        <View style={styles.metaItem}>
                          <Clock size={16} color="#6b7280" />
                          <Text style={styles.metaText}>{list.estimatedTime} min</Text>
                        </View>
                      </View>
                    </View>
                    <View style={styles.headerActions}>
                      <Badge style={styles.budgetBadge}>
                        <Text style={styles.budgetText}>{list.estimatedBudget}€</Text>
                      </Badge>
                      <Button
                        variant="outline"
                        onPress={() => exportToPDF(list)}
                        style={styles.pdfButton}
                      >
                        <Download size={16} color="#374151" style={styles.icon} />
                        <Text style={styles.buttonText}>PDF</Text>
                      </Button>
                      <Button
                        variant="destructive"
                        onPress={() => deleteShoppingList(list.id)}
                        style={styles.deleteButton}
                      >
                        <Trash2 size={16} color="#ffffff" />
                      </Button>
                    </View>
                  </View>
                  <View style={styles.progressContainer}>
                    <View style={styles.progressHeader}>
                      <Text style={styles.progressLabel}>Progress</Text>
                      <Text style={styles.progressValue}>{Math.round(progress)}%</Text>
                    </View>
                    <View style={styles.progressBar}>
                      <View style={[styles.progressFill, { width: `${progress}%` }]} />
                    </View>
                  </View>
                </CardHeader>
                <CardContent style={styles.listContent}>
                  {Object.entries(groupItemsByCategory(itemsToDisplay)).map(([category, items]) => (
                    <View key={category} style={styles.categoryContainer}>
                      <View style={styles.categoryHeader}>
                        <Package size={16} color="#374151" />
                        <Text style={styles.categoryTitle}>{category}</Text>
                        <Badge style={styles.categoryBadge}>
                          <Text style={styles.badgeText}>{items.length}</Text>
                        </Badge>
                      </View>
                      <View style={styles.itemsGrid}>
                        {items.map((item) => (
                          <View
                            key={item.id}
                            style={[
                              styles.itemContainer,
                              item.purchased ? styles.itemPurchased : styles.itemNotPurchased,
                            ]}
                          >
                            <Checkbox
                              checked={item.purchased}
                              onCheckedChange={() => toggleItemPurchased(list.id, item.id)}
                            />
                            <View style={styles.itemDetails}>
                              <Text
                                style={[
                                  styles.itemName,
                                  item.purchased && styles.itemNamePurchased,
                                ]}
                              >
                                {item.name}
                              </Text>
                              <View style={styles.itemMeta}>
                                <Text style={styles.itemQuantity}>
                                  {item.quantity} {item.unit}
                                </Text>
                                <Text style={styles.itemPrice}>{item.estimatedPrice}€</Text>
                              </View>
                            </View>
                          </View>
                        ))}
                      </View>
                    </View>
                  ))}
                </CardContent>
              </Card>
            );
          })}
        </View>

        {/* Empty State */}
        {shoppingLists.length === 0 && (
          <Card style={styles.emptyCard}>
            <CardContent style={styles.emptyContent}>
              <ShoppingCart size={64} color="#9ca3af" />
              <Text style={styles.emptyTitle}>No Shopping Lists</Text>
              <Text style={styles.emptyDescription}>
                Start by creating your first smart shopping list
              </Text>
              <Button onPress={generateSmartShoppingList} style={styles.createButton}>
                <Plus size={20} color="#ffffff" style={styles.icon} />
                <Text style={styles.buttonText}>Create My First List</Text>
              </Button>
            </CardContent>
          </Card>
        )}
      </ScrollView>
    </Layout>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  header: {
    flexDirection: 'column',
    gap: 16,
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#6b7280',
  },
  generateButton: {
    backgroundColor: '#16a34a',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  icon: {
    marginRight: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  statContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 24,
  },
  statText: {
    marginLeft: 16,
  },
  statLabel: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  listsContainer: {
    gap: 24,
  },
  listCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    overflow: 'hidden',
  },
  listHeader: {
    backgroundColor: '#f0f9ff',
    padding: 24,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  listTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  listMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginTop: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 14,
    color: '#6b7280',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  budgetBadge: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#16a34a',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  budgetText: {
    fontSize: 14,
    color: '#16a34a',
    fontWeight: '500',
  },
  pdfButton: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#ef4444',
    padding: 8,
    borderRadius: 8,
  },
  progressContainer: {
    marginTop: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  progressLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  progressValue: {
    fontSize: 14,
    color: '#6b7280',
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
  },
  progressFill: {
    height: 8,
    backgroundColor: '#16a34a',
    borderRadius: 4,
  },
  listContent: {
    padding: 24,
  },
  categoryContainer: {
    marginBottom: 24,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  categoryBadge: {
    backgroundColor: '#e5e7eb',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    color: '#374151',
  },
  itemsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  itemContainer: {
    flex: 1,
    minWidth: '45%',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    gap: 12,
  },
  itemPurchased: {
    backgroundColor: '#f0fdf4',
    borderColor: '#bbf7d0',
  },
  itemNotPurchased: {
    backgroundColor: '#ffffff',
    borderColor: '#e5e7eb',
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
  itemNamePurchased: {
    textDecorationLine: 'line-through',
    color: '#6b7280',
  },
  itemMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  itemQuantity: {
    fontSize: 14,
    color: '#6b7280',
  },
  itemPrice: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  emptyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  emptyContent: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginVertical: 16,
  },
  emptyDescription: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 24,
  },
  createButton: {
    backgroundColor: '#16a34a',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
  },
});

export default ListeDeCourses;