import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Image,
  Platform, // To handle potential platform-specific styling or logic
} from 'react-native';
import { Picker } from '@react-native-picker/picker'; // For dropdowns/select
import Icon from 'react-native-vector-icons/Feather'; // Using Feather icons from react-native-vector-icons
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
} from 'firebase/firestore';

interface Ingredient {
  id: string;
  name: string;
  category: string;
  unit: string;
  image?: string;
  stock: number;
  minStock: number;
  cost: number;
}

const categories = [
  'Fruits & Légumes',
  'Viande',
  'Poisson',
  'Produits Laitiers',
  'Épicerie',
  'Boissons',
];

const units = [
  'kg',
  'g',
  'L',
  'ml',
  'pièce',
  'paquet',
];

const IngredientsManagement: React.FC = () => {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('');
  const [form, setForm] = useState({
    name: '',
    category: '',
    unit: '',
    stock: 0,
    minStock: 0,
    cost: 0,
    image: '',
  });

  // --- Fetching data from Firestore ---
  useEffect(() => {
    const fetchIngredients = async () => {
      try {
        const ingredientsCol = collection(db, 'ingredients');
        const q = query(ingredientsCol, orderBy('name'));
        const ingredientSnapshot: QuerySnapshot<DocumentData> = await getDocs(q);
        const ingredientsList = ingredientSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Ingredient[];
        setIngredients(ingredientsList);
      } catch (error) {
        console.error('Error fetching ingredients: ', error);
        Alert.alert('Error', 'Failed to load ingredients.'); // Replaced toast.error
      }
    };

    fetchIngredients();
  }, []);

  const filteredIngredients = ingredients.filter(ingredient => {
    const matchesSearch = ingredient.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !filterCategory || ingredient.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const lowStockIngredients = ingredients.filter(ing => ing.stock <= ing.minStock);

  // --- Form Submission (Add/Edit) ---
  const handleSubmit = async () => { // Removed React.FormEvent as it's not applicable
    try {
      if (editingId) {
        // Edit mode
        const ingredientRef = doc(db, 'ingredients', editingId);
        await updateDoc(ingredientRef, form);
        setIngredients(prev =>
          prev.map(ing =>
            ing.id === editingId
              ? { ...ing, ...form, id: editingId }
              : ing
          )
        );
        Alert.alert('Success', 'Ingredient updated successfully!'); // Replaced toast.success
      } else {
        // Add mode
        const docRef = await addDoc(collection(db, 'ingredients'), form);
        setIngredients(prev => [...prev, { id: docRef.id, ...form }]);
        Alert.alert('Success', 'Ingredient added successfully!'); // Replaced toast.success
      }
      resetForm();
    } catch (error) {
      console.error('Error submitting ingredient: ', error);
      Alert.alert('Error', 'Failed to save ingredient.'); // Replaced toast.error
    }
  };

  const resetForm = () => {
    setForm({
      name: '',
      category: '',
      unit: '',
      stock: 0,
      minStock: 0,
      cost: 0,
      image: '',
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (ingredient: Ingredient) => {
    setForm({
      name: ingredient.name,
      category: ingredient.category,
      unit: ingredient.unit,
      stock: ingredient.stock,
      minStock: ingredient.minStock,
      cost: ingredient.cost,
      image: ingredient.image || '',
    });
    setEditingId(ingredient.id);
    setShowForm(true);
  };

  // --- Delete an ingredient ---
  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'ingredients', id));
      setIngredients(prev => prev.filter(ing => ing.id !== id));
      Alert.alert('Success', 'Ingredient deleted!'); // Replaced toast.success
    } catch (error) {
      console.error('Error deleting ingredient: ', error);
      Alert.alert('Error', 'Failed to delete ingredient.'); // Replaced toast.error
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Fruits & Légumes': return styles.badgeGreen;
      case 'Viande': return styles.badgeRed;
      case 'Poisson': return styles.badgeBlue;
      case 'Produits Laitiers': return styles.badgeYellow;
      case 'Épicerie': return styles.badgePurple;
      case 'Boissons': return styles.badgeOrange;
      default: return styles.badgeGray;
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Header with alerts */}
      <View style={styles.headerContainer}>
        <View>
          <Text style={styles.headerTitle}>Gestion des Ingrédients</Text>
          {lowStockIngredients.length > 0 && (
            <View style={styles.lowStockAlert}>
              <Text style={styles.lowStockText}>
                ⚠️ {lowStockIngredients.length} ingrédient(s) en rupture de stock
              </Text>
            </View>
          )}
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowForm(true)}
        >
          <Icon name="plus" size={20} color="#fff" style={styles.iconMarginRight} />
          <Text style={styles.addButtonText}>Ajouter un ingrédient</Text>
        </TouchableOpacity>
      </View>

      {/* Filters and search */}
      <View style={styles.card}>
        <View style={styles.filterContainer}>
          <View style={styles.searchInputContainer}>
            <Icon name="search" size={16} color="#9ca3af" style={styles.searchIcon} />
            <TextInput
              placeholder="Rechercher un ingrédient..."
              value={searchTerm}
              onChangeText={setSearchTerm}
              style={styles.searchInput}
            />
          </View>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={filterCategory}
              onValueChange={(itemValue) => setFilterCategory(itemValue)}
              style={styles.picker}
            >
              <Picker.Item label="Toutes les catégories" value="" />
              {categories.map(cat => (
                <Picker.Item key={cat} label={cat} value={cat} />
              ))}
            </Picker>
          </View>
        </View>
      </View>

      {/* Add/Edit Form */}
      {showForm && (
        <View style={[styles.card, styles.formCard]}>
          <View style={styles.formHeader}>
            <Text style={styles.formTitle}>
              {editingId ? "Modifier l'ingrédient" : 'Nouvel ingrédient'}
            </Text>
            <TouchableOpacity onPress={resetForm} style={styles.closeFormButton}>
              <Icon name="x" size={20} color="#6b7280" />
            </TouchableOpacity>
          </View>
          <View style={styles.formContent}>
            <View style={styles.formRow}>
              <View style={styles.formField}>
                <Text style={styles.label}>Nom de l'ingrédient</Text>
                <TextInput
                  value={form.name}
                  onChangeText={text => setForm({ ...form, name: text })}
                  style={styles.input}
                  placeholder="Nom"
                />
              </View>

              <View style={styles.formField}>
                <Text style={styles.label}>Catégorie</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={form.category}
                    onValueChange={(itemValue) => setForm({ ...form, category: itemValue })}
                    style={styles.picker}
                  >
                    <Picker.Item label="Sélectionner une catégorie" value="" />
                    {categories.map(cat => (
                      <Picker.Item key={cat} label={cat} value={cat} />
                    ))}
                  </Picker>
                </View>
              </View>
            </View>

            <View style={styles.formRow}>
              <View style={styles.formField}>
                <Text style={styles.label}>Unité</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={form.unit}
                    onValueChange={(itemValue) => setForm({ ...form, unit: itemValue })}
                    style={styles.picker}
                  >
                    <Picker.Item label="Sélectionner une unité" value="" />
                    {units.map(unit => (
                      <Picker.Item key={unit} label={unit} value={unit} />
                    ))}
                  </Picker>
                </View>
              </View>

              <View style={styles.formField}>
                <Text style={styles.label}>Stock actuel</Text>
                <TextInput
                  keyboardType="numeric"
                  value={form.stock.toString()}
                  onChangeText={text => setForm({ ...form, stock: parseFloat(text) || 0 })}
                  style={styles.input}
                  placeholder="0"
                />
              </View>
            </View>

            <View style={styles.formRow}>
              <View style={styles.formField}>
                <Text style={styles.label}>Stock minimum</Text>
                <TextInput
                  keyboardType="numeric"
                  value={form.minStock.toString()}
                  onChangeText={text => setForm({ ...form, minStock: parseFloat(text) || 0 })}
                  style={styles.input}
                  placeholder="0"
                />
              </View>

              <View style={styles.formField}>
                <Text style={styles.label}>Prix unitaire (€)</Text>
                <TextInput
                  keyboardType="numeric"
                  value={form.cost.toString()}
                  onChangeText={text => setForm({ ...form, cost: parseFloat(text) || 0 })}
                  style={styles.input}
                  placeholder="0.00"
                />
              </View>
            </View>

            <View style={styles.formFieldFullWidth}>
              <Text style={styles.label}>URL de l'image</Text>
              <TextInput
                value={form.image}
                onChangeText={text => setForm({ ...form, image: text })}
                style={styles.input}
                placeholder="https://..."
              />
            </View>

            <View style={styles.formButtons}>
              <TouchableOpacity onPress={handleSubmit} style={styles.submitButton}>
                <Icon name="save" size={16} color="#fff" style={styles.iconMarginRight} />
                <Text style={styles.submitButtonText}>{editingId ? 'Modifier' : 'Ajouter'}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={resetForm} style={styles.cancelButton}>
                <Text style={styles.cancelButtonText}>Annuler</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* Ingredients List */}
      <View style={styles.ingredientsGrid}>
        {filteredIngredients.map(ingredient => (
          <View
            key={ingredient.id}
            style={[
              styles.ingredientCard,
              ingredient.stock <= ingredient.minStock && styles.lowStockCard,
            ]}
          >
            <View style={styles.cardContent}>
              <View style={styles.cardHeaderBadges}>
                <View style={[styles.badge, getCategoryColor(ingredient.category)]}>
                  <Text style={styles.badgeText}>{ingredient.category}</Text>
                </View>
                {ingredient.stock <= ingredient.minStock && (
                  <View style={[styles.badge, styles.badgeDestructive]}>
                    <Text style={styles.badgeText}>Stock bas</Text>
                  </View>
                )}
              </View>

              <View style={styles.cardImageContainer}>
                {ingredient.image ? (
                  <Image
                    source={{ uri: ingredient.image }}
                    style={styles.ingredientImage}
                  />
                ) : (
                  <View style={styles.noImageIconContainer}>
                    <Icon name="box" size={32} color="#9ca3af" /> {/* Changed Package2 to box from Feather */}
                  </View>
                )}
                <Text style={styles.ingredientName}>{ingredient.name}</Text>
              </View>

              <View style={styles.ingredientDetails}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Stock:</Text>
                  <Text
                    style={[
                      styles.detailValue,
                      ingredient.stock <= ingredient.minStock ? styles.textRed : styles.textGreen,
                    ]}
                  >
                    {ingredient.stock} {ingredient.unit}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Stock min:</Text>
                  <Text style={styles.detailValue}>
                    {ingredient.minStock} {ingredient.unit}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Prix:</Text>
                  <Text style={styles.detailValue}>
                    {ingredient.cost}€/{ingredient.unit}
                  </Text>
                </View>
              </View>

              <View style={styles.cardActions}>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => handleEdit(ingredient)}
                >
                  <Icon name="edit" size={16} color="#3b82f6" style={styles.iconMarginRight} />
                  <Text style={styles.editButtonText}>Modifier</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDelete(ingredient.id)}
                >
                  <Icon name="trash-2" size={16} color="#dc2626" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}
      </View>

      {filteredIngredients.length === 0 && (
        <View style={styles.noIngredientsCard}>
          <Icon name="box" size={64} color="#9ca3af" style={styles.noIngredientsIcon} />
          <Text style={styles.noIngredientsTitle}>Aucun ingrédient trouvé</Text>
          <Text style={styles.noIngredientsText}>Commencez par ajouter votre premier ingrédient</Text>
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
    paddingBottom: 40, // Add some padding at the bottom for scrollability
  },
  headerContainer: {
    flexDirection: 'column',
    marginBottom: 24, // space-y-6 equivalent on top-level
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937', // text-gray-900
    marginBottom: 16,
  },
  lowStockAlert: {
    marginTop: 8,
    padding: 12,
    backgroundColor: '#fef2f2', // bg-red-50
    borderColor: '#fecaca', // border-red-200
    borderWidth: 1,
    borderRadius: 8,
  },
  lowStockText: {
    color: '#b91c1c', // text-red-800
    fontWeight: '600', // font-medium
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#059669', // bg-emerald-600
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignSelf: Platform.OS === 'web' ? 'flex-end' : 'flex-start', // Align button
    marginTop: 16, // Added margin for spacing on mobile
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  iconMarginRight: {
    marginRight: 8,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2, // Android shadow
    marginBottom: 24,
  },
  filterContainer: {
    flexDirection: 'column',
    gap: 16,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#d1d5db', // border-gray-300
    borderWidth: 1,
    borderRadius: 8,
    paddingLeft: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 40,
    fontSize: 16,
    color: '#1f2937',
  },
  pickerContainer: {
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 8,
    // Overflow hidden to clip the picker on Android if needed
    overflow: 'hidden',
    height: 50, // Fixed height for consistency
    justifyContent: 'center',
  },
  picker: {
    height: 50, // Should match pickerContainer height
    width: '100%',
  },
  formCard: {
    borderColor: '#a7f3d0', // border-emerald-200
    backgroundColor: '#ecfdf5', // bg-emerald-50
  },
  formHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#d1fae5', // bg-emerald-100
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    marginBottom: 16, // Add margin to separate from content
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#065f46', // text-emerald-800
  },
  closeFormButton: {
    padding: 8,
  },
  formContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  formRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16, // Equivalent of gap-6
    marginBottom: 16,
  },
  formField: {
    flex: 1,
  },
  formFieldFullWidth: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151', // text-gray-700
    marginBottom: 4,
  },
  input: {
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#1f2937',
    height: 44, // Consistent input height
  },
  formButtons: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 16,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#059669', // bg-emerald-600
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  submitButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  cancelButton: {
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
  },
  cancelButtonText: {
    color: '#1f2937',
    fontWeight: '600',
    fontSize: 16,
  },
  ingredientsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16, // Roughly translates to gap-6
    marginBottom: 24,
  },
  ingredientCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    width: '48%', // For 2 columns on smaller screens (md:grid-cols-2)
    marginBottom: 16, // Spacing between rows
    // Adjust for larger screens
    '@media (min-width: 768px)': { // md breakpoint
      width: '31%', // For 3 columns (lg:grid-cols-3)
    },
    '@media (min-width: 1024px)': { // lg breakpoint
      width: '23%', // For 4 columns (xl:grid-cols-4)
    },
  },
  cardContent: {
    padding: 16,
  },
  lowStockCard: {
    borderColor: '#fca5a5', // border-red-300
    backgroundColor: '#fef2f2', // bg-red-50
    borderWidth: 1,
  },
  cardHeaderBadges: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  badge: {
    borderRadius: 9999, // full rounded
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff', // Default badge text color, overridden by specific badge styles
  },
  badgeGreen: { backgroundColor: '#dcfce7', }, // bg-green-100
  textGreen: { color: '#16a34a', }, // text-green-800
  badgeRed: { backgroundColor: '#fee2e2', }, // bg-red-100
  textRed: { color: '#ef4444', }, // text-red-800
  badgeBlue: { backgroundColor: '#e0f2fe', }, // bg-blue-100
  textBlue: { color: '#2563eb', }, // text-blue-800
  badgeYellow: { backgroundColor: '#fef9c3', }, // bg-yellow-100
  textYellow: { color: '#ca8a04', }, // text-yellow-800
  badgePurple: { backgroundColor: '#ede9fe', }, // bg-purple-100
  textPurple: { color: '#7c3aed', }, // text-purple-800
  badgeOrange: { backgroundColor: '#ffedd5', }, // bg-orange-100
  textOrange: { color: '#ea580c', }, // text-orange-800
  badgeGray: { backgroundColor: '#e5e7eb', }, // bg-gray-100
  textGray: { color: '#4b5563', }, // text-gray-800
  badgeDestructive: {
    backgroundColor: '#ef4444', // Red-600
    color: '#fff',
  },
  cardImageContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  ingredientImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    resizeMode: 'cover',
    marginBottom: 12,
  },
  noImageIconContainer: {
    width: 80,
    height: 80,
    backgroundColor: '#e5e7eb', // bg-gray-200
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  ingredientName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  ingredientDetails: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  detailLabel: {
    fontSize: 14,
    color: '#4b5563', // text-gray-600
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4b5563',
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
  },
  editButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 8,
  },
  editButtonText: {
    color: '#3b82f6', // blue-600
    fontWeight: '600',
  },
  deleteButton: {
    padding: 8,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderColor: '#fca5a5', // red-300
    borderWidth: 1,
  },
  noIngredientsCard: {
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
  noIngredientsIcon: {
    marginBottom: 16,
  },
  noIngredientsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 8,
  },
  noIngredientsText: {
    color: '#4b5563',
    textAlign: 'center',
  },
});

export default IngredientsManagement;