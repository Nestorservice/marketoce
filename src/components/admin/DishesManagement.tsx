import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Pressable,
  Switch, // For checkboxes
  Alert, // For confirmation dialogs
} from 'react-native';
import { Card, Button as PaperButton, TextInput, DefaultTheme, Provider as PaperProvider } from 'react-native-paper';
import Icon from 'react-native-vector-icons/Feather'; // Using Feather icons
import { Picker } from '@react-native-picker/picker'; // For dropdowns
import Toast from 'react-native-toast-message'; // For notifications

// Import Firebase functions (ensure correct path and React Native compatibility)
import {
  db,
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  DocumentData,
  QuerySnapshot,
} from '../../services/firebase';

// Define types (remains the same)
interface Ingredient {
  id: string;
  name: string;
  image?: string; // This will now be a URI or local asset name
}

interface DishIngredient {
  ingredientId: string;
  quantity: number;
  unit: string;
}

interface Dish {
  id: string;
  name: string;
  category: string;
  description: string;
  approved: boolean;
  prepTime: number;
  servings: number;
  difficulty: 'Facile' | 'Moyen' | 'Difficile';
  rating: number;
  nutritionalInfo: {
    protein: number;
    carbs: number;
    fat: number;
    calories: number;
  };
  dietaryFlags: {
    vegetarian: boolean;
    halal: boolean;
    glutenFree: boolean;
    sportFriendly: boolean;
  };
  ingredients: DishIngredient[];
  image?: string; // This will be a URI for remote images
}

// Simulated ingredient data with local placeholder image
// For actual images, you'd likely fetch from Firebase Storage or use actual URLs.
// If '/placeholder.svg' is a local SVG, you'll need react-native-svg for rendering.
// For simplicity, let's represent it as a local import if it's a static image file (e.g., PNG).
// Or, if it's a remote URL, keep it as string.
const availableIngredients: Ingredient[] = [
  { id: '1', name: 'Tomates cerises', image: 'https://via.placeholder.com/40/FF5733/FFFFFF?text=TC' },
  { id: '2', name: 'Quinoa bio', image: 'https://via.placeholder.com/40/33FF57/FFFFFF?text=QB' },
  { id: '3', name: 'Saumon atlantique', image: 'https://via.placeholder.com/40/3357FF/FFFFFF?text=SA' },
  { id: '4', name: 'Avocat', image: 'https://via.placeholder.com/40/FF33E0/FFFFFF?text=Av' },
  { id: '5', name: 'Feta', image: 'https://via.placeholder.com/40/33FFF0/FFFFFF?text=Ft' },
  { id: '6', name: 'Roquette', image: 'https://via.placeholder.com/40/F033FF/FFFFFF?text=Rq' },
  { id: '7', name: 'Huile d\'olive', image: 'https://via.placeholder.com/40/FFFF33/000000?text=HO' },
  { id: '8', name: 'Citron', image: 'https://via.placeholder.com/40/A0FF33/000000?text=Ct' },
];

// Custom theme for React Native Paper (optional, but good practice for consistent styling)
const theme = {
  ...DefaultTheme,
  roundness: 8,
  colors: {
    ...DefaultTheme.colors,
    primary: '#059669', // Emerald-600
    accent: '#10b981', // Emerald-500
    background: '#f0fdf4', // Emerald-50
    surface: '#ffffff',
    text: '#1a202c',
    error: '#dc2626',
  },
};

const DishesManagement: React.FC = () => {
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('');
  const [filterApproved, setFilterApproved] = useState<string>('');
  const [selectedDish, setSelectedDish] = useState<Dish | null>(null); // For modal view

  const [form, setForm] = useState({
    name: '',
    category: '',
    description: '',
    prepTime: 0,
    servings: 1,
    difficulty: 'Facile' as 'Facile' | 'Moyen' | 'Difficile',
    image: '',
    protein: 0,
    carbs: 0,
    fat: 0,
    calories: 0,
    vegetarian: false,
    halal: false,
    glutenFree: false,
    sportFriendly: false,
    ingredients: [] as DishIngredient[],
  });

  const categories = ['Petit-déjeuner', 'Déjeuner', 'Dîner', 'Collation', 'Dessert'];

  // --- Fetching data from Firestore ---
  useEffect(() => {
    const fetchDishes = async () => {
      try {
        const dishesCol = collection(db, 'dishes');
        const dishSnapshot: QuerySnapshot<DocumentData> = await getDocs(dishesCol);
        const dishesList = dishSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Dish[];
        setDishes(dishesList);
      } catch (error) {
        console.error("Error fetching dishes: ", error);
        Toast.show({
          type: 'error',
          text1: 'Erreur',
          text2: 'Erreur lors du chargement des plats.',
        });
      }
    };

    fetchDishes();
  }, []);

  const filteredDishes = dishes.filter(dish => {
    const matchesSearch = dish.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dish.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !filterCategory || dish.category === filterCategory;
    const matchesApproved = !filterApproved ||
      (filterApproved === 'approved' && dish.approved) ||
      (filterApproved === 'pending' && !dish.approved);
    return matchesSearch && matchesCategory && matchesApproved;
  });

  const getIngredientInfo = (ingredientId: string) => {
    return availableIngredients.find(ing => ing.id === ingredientId);
  };

  // --- Form Submission (Add/Edit) ---
  const handleSubmit = async () => {
    try {
      if (editingId) {
        const dishRef = doc(db, 'dishes', editingId);
        await updateDoc(dishRef, {
          ...form,
          nutritionalInfo: {
            protein: form.protein,
            carbs: form.carbs,
            fat: form.fat,
            calories: form.calories
          },
          dietaryFlags: {
            vegetarian: form.vegetarian,
            halal: form.halal,
            glutenFree: form.glutenFree,
            sportFriendly: form.sportFriendly
          },
          approved: false // Reset approval when edited
        });
        setDishes(prev => prev.map(dish =>
          dish.id === editingId
            ? {
              ...dish,
              ...form,
              nutritionalInfo: {
                protein: form.protein,
                carbs: form.carbs,
                fat: form.fat,
                calories: form.calories
              },
              dietaryFlags: {
                vegetarian: form.vegetarian,
                halal: form.halal,
                glutenFree: form.glutenFree,
                sportFriendly: form.sportFriendly
              },
              approved: false
            }
            : dish
        ));
        Toast.show({
          type: 'success',
          text1: 'Succès',
          text2: 'Plat modifié avec succès.',
        });
      } else {
        const newDish: Omit<Dish, 'id' | 'rating'> = {
          ...form,
          approved: false,
          nutritionalInfo: {
            protein: form.protein,
            carbs: form.carbs,
            fat: form.fat,
            calories: form.calories
          },
          dietaryFlags: {
            vegetarian: form.vegetarian,
            halal: form.halal,
            glutenFree: form.glutenFree,
            sportFriendly: form.sportFriendly
          }
        };
        const docRef = await addDoc(collection(db, 'dishes'), { ...newDish, rating: 0 });
        setDishes(prev => [...prev, { ...newDish, id: docRef.id, rating: 0 }]);
        Toast.show({
          type: 'success',
          text1: 'Succès',
          text2: 'Plat ajouté avec succès.',
        });
      }
      resetForm();
    } catch (error) {
      console.error("Error submitting dish: ", error);
      Toast.show({
        type: 'error',
        text1: 'Erreur',
        text2: "Erreur lors de l'enregistrement du plat.",
      });
    }
  };

  const resetForm = () => {
    setForm({
      name: '',
      category: '',
      description: '',
      prepTime: 0,
      servings: 1,
      difficulty: 'Facile',
      image: '',
      protein: 0,
      carbs: 0,
      fat: 0,
      calories: 0,
      vegetarian: false,
      halal: false,
      glutenFree: false,
      sportFriendly: false,
      ingredients: []
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (dish: Dish) => {
    setForm({
      name: dish.name,
      category: dish.category,
      description: dish.description,
      prepTime: dish.prepTime,
      servings: dish.servings,
      difficulty: dish.difficulty,
      image: dish.image || '',
      protein: dish.nutritionalInfo.protein,
      carbs: dish.nutritionalInfo.carbs,
      fat: dish.nutritionalInfo.fat,
      calories: dish.nutritionalInfo.calories,
      vegetarian: dish.dietaryFlags.vegetarian,
      halal: dish.dietaryFlags.halal,
      glutenFree: dish.dietaryFlags.glutenFree,
      sportFriendly: dish.dietaryFlags.sportFriendly,
      ingredients: dish.ingredients
    });
    setEditingId(dish.id);
    setShowForm(true);
  };

  // --- Delete Dish ---
  const handleDelete = (id: string) => {
    Alert.alert(
      "Confirmation de suppression",
      "Êtes-vous sûr de vouloir supprimer ce plat ?",
      [
        {
          text: "Annuler",
          style: "cancel"
        },
        {
          text: "Supprimer",
          onPress: async () => {
            try {
              await deleteDoc(doc(db, 'dishes', id));
              setDishes(prev => prev.filter(dish => dish.id !== id));
              Toast.show({
                type: 'success',
                text1: 'Succès',
                text2: 'Plat supprimé.',
              });
            } catch (error) {
              console.error("Error deleting dish: ", error);
              Toast.show({
                type: 'error',
                text1: 'Erreur',
                text2: 'Erreur lors de la suppression du plat.',
              });
            }
          },
          style: "destructive"
        }
      ]
    );
  };

  // --- Approve Dish ---
  const handleApprove = async (id: string) => {
    try {
      const dishRef = doc(db, 'dishes', id);
      await updateDoc(dishRef, { approved: true });
      setDishes(prev => prev.map(dish =>
        dish.id === id ? { ...dish, approved: true } : dish
      ));
      Toast.show({
        type: 'success',
        text1: 'Succès',
        text2: 'Plat approuvé.',
      });
    } catch (error) {
      console.error("Error approving dish: ", error);
      Toast.show({
        type: 'error',
        text1: 'Erreur',
        text2: "Erreur lors de l'approbation du plat.",
      });
    }
  };

  const addIngredient = () => {
    setForm(prev => ({
      ...prev,
      ingredients: [...prev.ingredients, { ingredientId: '', quantity: 0, unit: '' }]
    }));
  };

  const removeIngredient = (index: number) => {
    setForm(prev => ({
      ...prev,
      ingredients: prev.ingredients.filter((_, i) => i !== index)
    }));
  };

  const updateIngredient = (index: number, field: keyof DishIngredient, value: any) => {
    setForm(prev => ({
      ...prev,
      ingredients: prev.ingredients.map((ing, i) =>
        i === index ? { ...ing, [field]: value } : ing
      )
    }));
  };

  return (
    <PaperProvider theme={theme}>
      <ScrollView contentContainerStyle={styles.scrollViewContainer}>
        {/* Header */}
        <View style={styles.headerContainer}>
          <View>
            <Text style={styles.headerTitle}>Gestion des Plats</Text>
            <Text style={styles.headerSubtitle}>Création et gestion des recettes avec ingrédients</Text>
          </View>
          <PaperButton
            mode="contained"
            onPress={() => setShowForm(true)}
            icon={() => <Icon name="plus" size={20} color="#fff" />}
            style={styles.addButton}
            labelStyle={styles.addButtonLabel}
          >
            Ajouter un plat
          </PaperButton>
        </View>

        {/* Filters and Search */}
        <Card style={styles.filterCard}>
          <Card.Content>
            <View style={styles.filterRow}>
              <View style={styles.searchContainer}>
                <Icon name="search" size={16} color="#9ca3af" style={styles.searchIcon} />
                <TextInput
                  placeholder="Rechercher un plat..."
                  value={searchTerm}
                  onChangeText={setSearchTerm}
                  style={styles.searchInput}
                  mode="outlined"
                  dense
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
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={filterApproved}
                  onValueChange={(itemValue) => setFilterApproved(itemValue)}
                  style={styles.picker}
                >
                  <Picker.Item label="Tous les statuts" value="" />
                  <Picker.Item label="Approuvés" value="approved" />
                  <Picker.Item label="En attente" value="pending" />
                </Picker>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Add/Edit Form */}
        {showForm && (
          <Card style={styles.formCard}>
            <Card.Title
              title={editingId ? 'Modifier le plat' : 'Nouveau plat'}
              titleStyle={styles.formCardTitle}
              right={() => (
                <TouchableOpacity onPress={resetForm} style={styles.closeFormButton}>
                  <Icon name="x" size={20} color="#6b7280" />
                </TouchableOpacity>
              )}
              style={styles.formCardHeader}
            />
            <Card.Content>
              <ScrollView showsVerticalScrollIndicator={false} style={styles.formScrollView}>
                <View style={styles.formSection}>
                  <Text style={styles.label}>Nom du plat</Text>
                  <TextInput
                    value={form.name}
                    onChangeText={(text) => setForm({ ...form, name: text })}
                    mode="outlined"
                    style={styles.textInput}
                    required
                  />
                </View>

                <View style={styles.formSection}>
                  <Text style={styles.label}>Catégorie</Text>
                  <View style={styles.pickerContainer}>
                    <Picker
                      selectedValue={form.category}
                      onValueChange={(itemValue) => setForm({ ...form, category: itemValue })}
                      style={styles.picker}
                      required
                    >
                      <Picker.Item label="Sélectionner une catégorie" value="" />
                      {categories.map(cat => (
                        <Picker.Item key={cat} label={cat} value={cat} />
                      ))}
                    </Picker>
                  </View>
                </View>

                <View style={styles.formSection}>
                  <Text style={styles.label}>Temps de préparation (min)</Text>
                  <TextInput
                    keyboardType="numeric"
                    value={form.prepTime.toString()}
                    onChangeText={(text) => setForm({ ...form, prepTime: parseInt(text) || 0 })}
                    mode="outlined"
                    style={styles.textInput}
                    required
                  />
                </View>

                <View style={styles.formSection}>
                  <Text style={styles.label}>Nombre de portions</Text>
                  <TextInput
                    keyboardType="numeric"
                    value={form.servings.toString()}
                    onChangeText={(text) => setForm({ ...form, servings: parseInt(text) || 1 })}
                    mode="outlined"
                    style={styles.textInput}
                    required
                  />
                </View>

                <View style={styles.formSection}>
                  <Text style={styles.label}>Difficulté</Text>
                  <View style={styles.pickerContainer}>
                    <Picker
                      selectedValue={form.difficulty}
                      onValueChange={(itemValue) => setForm({ ...form, difficulty: itemValue as any })}
                      style={styles.picker}
                    >
                      <Picker.Item label="Facile" value="Facile" />
                      <Picker.Item label="Moyen" value="Moyen" />
                      <Picker.Item label="Difficile" value="Difficile" />
                    </Picker>
                  </View>
                </View>

                <View style={styles.formSection}>
                  <Text style={styles.label}>URL de l'image</Text>
                  <TextInput
                    value={form.image}
                    onChangeText={(text) => setForm({ ...form, image: text })}
                    placeholder="https://..."
                    mode="outlined"
                    style={styles.textInput}
                  />
                </View>

                <View style={styles.formSection}>
                  <Text style={styles.label}>Description</Text>
                  <TextInput
                    value={form.description}
                    onChangeText={(text) => setForm({ ...form, description: text })}
                    multiline
                    numberOfLines={3}
                    mode="outlined"
                    style={styles.textArea}
                    required
                  />
                </View>

                {/* Ingredients */}
                <View style={styles.formSection}>
                  <View style={styles.sectionHeader}>
                    <Text style={styles.label}>Ingrédients</Text>
                    <PaperButton mode="outlined" onPress={addIngredient} compact>
                      <Icon name="plus" size={16} /> Ajouter
                    </PaperButton>
                  </View>
                  {form.ingredients.map((ingredient, index) => (
                    <View key={index} style={styles.ingredientRow}>
                      <View style={styles.ingredientPickerContainer}>
                        <Picker
                          selectedValue={ingredient.ingredientId}
                          onValueChange={(itemValue) => updateIngredient(index, 'ingredientId', itemValue)}
                          style={styles.picker}
                        >
                          <Picker.Item label="Sélectionner un ingrédient" value="" />
                          {availableIngredients.map(ing => (
                            <Picker.Item key={ing.id} label={ing.name} value={ing.id} />
                          ))}
                        </Picker>
                      </View>
                      <TextInput
                        keyboardType="numeric"
                        placeholder="Qté"
                        value={ingredient.quantity.toString()}
                        onChangeText={(text) => updateIngredient(index, 'quantity', parseFloat(text) || 0)}
                        style={styles.ingredientQuantityInput}
                        mode="outlined"
                        dense
                      />
                      <View style={styles.ingredientUnitPickerContainer}>
                        <Picker
                          selectedValue={ingredient.unit}
                          onValueChange={(itemValue) => updateIngredient(index, 'unit', itemValue)}
                          style={styles.picker}
                        >
                          <Picker.Item label="Unité" value="" />
                          <Picker.Item label="g" value="g" />
                          <Picker.Item label="kg" value="kg" />
                          <Picker.Item label="ml" value="ml" />
                          <Picker.Item label="L" value="L" />
                          <Picker.Item label="pièce" value="pièce" />
                          <Picker.Item label="cuillères" value="cuillères" />
                        </Picker>
                      </View>
                      <TouchableOpacity onPress={() => removeIngredient(index)} style={styles.removeIngredientButton}>
                        <Icon name="x" size={18} color="#fff" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>

                {/* Nutritional Info */}
                <View style={styles.formSection}>
                  <Text style={styles.label}>Informations nutritionnelles (par portion)</Text>
                  <View style={styles.nutritionalGrid}>
                    <View style={styles.nutritionalItem}>
                      <Text style={styles.subLabel}>Protéines (g)</Text>
                      <TextInput
                        keyboardType="numeric"
                        value={form.protein.toString()}
                        onChangeText={(text) => setForm({ ...form, protein: parseFloat(text) || 0 })}
                        mode="outlined"
                        dense
                      />
                    </View>
                    <View style={styles.nutritionalItem}>
                      <Text style={styles.subLabel}>Glucides (g)</Text>
                      <TextInput
                        keyboardType="numeric"
                        value={form.carbs.toString()}
                        onChangeText={(text) => setForm({ ...form, carbs: parseFloat(text) || 0 })}
                        mode="outlined"
                        dense
                      />
                    </View>
                    <View style={styles.nutritionalItem}>
                      <Text style={styles.subLabel}>Lipides (g)</Text>
                      <TextInput
                        keyboardType="numeric"
                        value={form.fat.toString()}
                        onChangeText={(text) => setForm({ ...form, fat: parseFloat(text) || 0 })}
                        mode="outlined"
                        dense
                      />
                    </View>
                    <View style={styles.nutritionalItem}>
                      <Text style={styles.subLabel}>Calories</Text>
                      <TextInput
                        keyboardType="numeric"
                        value={form.calories.toString()}
                        onChangeText={(text) => setForm({ ...form, calories: parseInt(text) || 0 })}
                        mode="outlined"
                        dense
                      />
                    </View>
                  </View>
                </View>

                {/* Dietary Flags */}
                <View style={styles.formSection}>
                  <Text style={styles.label}>Préférences alimentaires</Text>
                  <View style={styles.dietaryFlagsGrid}>
                    <View style={styles.checkboxContainer}>
                      <Switch
                        value={form.vegetarian}
                        onValueChange={(value) => setForm({ ...form, vegetarian: value })}
                      />
                      <Text style={styles.checkboxLabel}>Végétarien</Text>
                    </View>
                    <View style={styles.checkboxContainer}>
                      <Switch
                        value={form.halal}
                        onValueChange={(value) => setForm({ ...form, halal: value })}
                      />
                      <Text style={styles.checkboxLabel}>Halal</Text>
                    </View>
                    <View style={styles.checkboxContainer}>
                      <Switch
                        value={form.glutenFree}
                        onValueChange={(value) => setForm({ ...form, glutenFree: value })}
                      />
                      <Text style={styles.checkboxLabel}>Sans gluten</Text>
                    </View>
                    <View style={styles.checkboxContainer}>
                      <Switch
                        value={form.sportFriendly}
                        onValueChange={(value) => setForm({ ...form, sportFriendly: value })}
                      />
                      <Text style={styles.checkboxLabel}>Sport</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.formActions}>
                  <PaperButton
                    mode="contained"
                    onPress={handleSubmit}
                    icon={() => <Icon name="save" size={18} color="#fff" />}
                    style={styles.saveButton}
                    labelStyle={styles.saveButtonLabel}
                  >
                    {editingId ? 'Modifier' : 'Ajouter'}
                  </PaperButton>
                  <PaperButton mode="outlined" onPress={resetForm}>
                    Annuler
                  </PaperButton>
                </View>
              </ScrollView>
            </Card.Content>
          </Card>
        )}

        {/* List of Dishes */}
        <View style={styles.dishesGrid}>
          {filteredDishes.map((dish) => (
            <Card key={dish.id} style={styles.dishCard}>
              <Card.Content>
                <View style={styles.dishHeader}>
                  <View style={styles.dishTitleSection}>
                    <Text style={styles.dishTitle}>{dish.name}</Text>
                    <View style={styles.dishMeta}>
                      <View style={styles.dishMetaItem}>
                        <Icon name="clock" size={16} color="#6b7280" />
                        <Text style={styles.dishMetaText}>{dish.prepTime} min</Text>
                      </View>
                      <View style={styles.dishMetaItem}>
                        <Icon name="users" size={16} color="#6b7280" />
                        <Text style={styles.dishMetaText}>{dish.servings} pers.</Text>
                      </View>
                      <View style={styles.dishMetaItem}>
                        <Icon name="star" size={16} color="#facc15" />
                        <Text style={styles.dishMetaText}>{dish.rating ? dish.rating.toFixed(1) : 'N/A'}</Text>
                      </View>
                    </View>
                  </View>
                  <View style={styles.dishBadges}>
                    <View style={[styles.badge, dish.approved ? styles.badgeApproved : styles.badgePending]}>
                      <Text style={dish.approved ? styles.badgeApprovedText : styles.badgePendingText}>
                        {dish.approved ? 'Approuvé' : 'En attente'}
                      </Text>
                    </View>
                    <View style={styles.badgeOutline}>
                      <Text style={styles.badgeOutlineText}>{dish.difficulty}</Text>
                    </View>
                  </View>
                </View>

                {dish.image ? (
                  <Image
                    source={{ uri: dish.image }}
                    style={styles.dishImage}
                  />
                ) : (
                  <View style={styles.placeholderImageContainer}>
                    <Icon name="image" size={48} color="#9ca3af" />
                  </View>
                )}

                <Text style={styles.dishDescription}>{dish.description}</Text>

                {/* Ingredients with images */}
                <View style={styles.ingredientsSection}>
                  <Text style={styles.ingredientsHeader}>Ingrédients ({dish.ingredients.length})</Text>
                  <View style={styles.ingredientsGrid}>
                    {dish.ingredients.slice(0, 4).map((ingredient, index) => {
                      const ingredientInfo = getIngredientInfo(ingredient.ingredientId);
                      return ingredientInfo ? (
                        <View key={index} style={styles.ingredientItem}>
                          <Image
                            source={{ uri: ingredientInfo.image }}
                            style={styles.ingredientImage}
                          />
                          <View style={styles.ingredientTextContainer}>
                            <Text numberOfLines={1} ellipsizeMode="tail" style={styles.ingredientName}>
                              {ingredientInfo.name}
                            </Text>
                            <Text style={styles.ingredientQuantity}>{ingredient.quantity} {ingredient.unit}</Text>
                          </View>
                        </View>
                      ) : null;
                    })}
                    {dish.ingredients.length > 4 && (
                      <View style={styles.moreIngredients}>
                        <Text style={styles.moreIngredientsText}>+{dish.ingredients.length - 4} autres</Text>
                      </View>
                    )}
                  </View>
                </View>

                {/* Nutritional Info */}
                <View style={styles.nutritionSection}>
                  <Text style={styles.nutritionHeader}>Nutrition (par portion)</Text>
                  <View style={styles.nutritionGrid}>
                    <View style={styles.nutritionItem}>
                      <Text style={styles.nutritionLabel}>Calories:</Text>
                      <Text style={styles.nutritionValue}>{dish.nutritionalInfo.calories}</Text>
                    </View>
                    <View style={styles.nutritionItem}>
                      <Text style={styles.nutritionLabel}>Protéines:</Text>
                      <Text style={styles.nutritionValue}>{dish.nutritionalInfo.protein}g</Text>
                    </View>
                    <View style={styles.nutritionItem}>
                      <Text style={styles.nutritionLabel}>Glucides:</Text>
                      <Text style={styles.nutritionValue}>{dish.nutritionalInfo.carbs}g</Text>
                    </View>
                    <View style={styles.nutritionItem}>
                      <Text style={styles.nutritionLabel}>Lipides:</Text>
                      <Text style={styles.nutritionValue}>{dish.nutritionalInfo.fat}g</Text>
                    </View>
                  </View>
                </View>

                {/* Dietary Flags */}
                <View style={styles.dietaryFlagsBadgeContainer}>
                  {dish.dietaryFlags.vegetarian && (
                    <View style={[styles.badgeOutline, { borderColor: '#16a34a' }]}>
                      <Text style={[styles.badgeOutlineText, { color: '#16a34a' }]}>Végétarien</Text>
                    </View>
                  )}
                  {dish.dietaryFlags.halal && (
                    <View style={[styles.badgeOutline, { borderColor: '#2563eb' }]}>
                      <Text style={[styles.badgeOutlineText, { color: '#2563eb' }]}>Halal</Text>
                    </View>
                  )}
                  {dish.dietaryFlags.glutenFree && (
                    <View style={[styles.badgeOutline, { borderColor: '#ea580c' }]}>
                      <Text style={[styles.badgeOutlineText, { color: '#ea580c' }]}>Sans gluten</Text>
                    </View>
                  )}
                  {dish.dietaryFlags.sportFriendly && (
                    <View style={[styles.badgeOutline, { borderColor: '#7c3aed' }]}>
                      <Text style={[styles.badgeOutlineText, { color: '#7c3aed' }]}>Sport</Text>
                    </View>
                  )}
                </View>

                {/* Actions */}
                <View style={styles.dishActions}>
                  <PaperButton
                    mode="outlined"
                    onPress={() => setSelectedDish(dish)}
                    compact
                    style={styles.actionButton}
                  >
                    <Icon name="eye" size={16} /> Voir
                  </PaperButton>
                  <PaperButton
                    mode="outlined"
                    onPress={() => handleEdit(dish)}
                    compact
                  >
                    <Icon name="edit" size={16} />
                  </PaperButton>
                  {!dish.approved && (
                    <PaperButton
                      mode="contained"
                      onPress={() => handleApprove(dish.id)}
                      compact
                      style={styles.approveButton}
                    >
                      <Text style={styles.approveButtonText}>✓</Text>
                    </PaperButton>
                  )}
                  <PaperButton
                    mode="contained"
                    onPress={() => handleDelete(dish.id)}
                    compact
                    style={styles.deleteButton}
                  >
                    <Icon name="trash-2" size={16} color="#fff" />
                  </PaperButton>
                </View>
              </Card.Content>
            </Card>
          ))}
        </View>

        {filteredDishes.length === 0 && (
          <Card style={styles.noDishesCard}>
            <Card.Content style={styles.noDishesContent}>
              <Icon name="image" size={64} color="#9ca3af" style={styles.noDishesIcon} />
              <Text style={styles.noDishesTitle}>Aucun plat trouvé</Text>
              <Text style={styles.noDishesText}>Aucun plat ne correspond aux critères de recherche</Text>
            </Card.Content>
          </Card>
        )}
      </ScrollView>

      {/* Dish Detail Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={!!selectedDish}
        onRequestClose={() => setSelectedDish(null)}
      >
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
            <Pressable
              style={styles.modalCloseButton}
              onPress={() => setSelectedDish(null)}
            >
              <Icon name="x" size={24} color="#333" />
            </Pressable>
            {selectedDish && (
              <ScrollView contentContainerStyle={styles.modalContent}>
                <Text style={styles.modalTitle}>{selectedDish.name}</Text>
                {selectedDish.image ? (
                  <Image source={{ uri: selectedDish.image }} style={styles.modalImage} />
                ) : (
                  <View style={styles.placeholderImageContainerModal}>
                    <Icon name="image" size={60} color="#9ca3af" />
                  </View>
                )}
                <Text style={styles.modalDescription}>{selectedDish.description}</Text>

                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Détails:</Text>
                  <Text style={styles.modalDetailText}>Catégorie: {selectedDish.category}</Text>
                  <Text style={styles.modalDetailText}>Préparation: {selectedDish.prepTime} min</Text>
                  <Text style={styles.modalDetailText}>Portions: {selectedDish.servings}</Text>
                  <Text style={styles.modalDetailText}>Difficulté: {selectedDish.difficulty}</Text>
                  <Text style={styles.modalDetailText}>Note: {selectedDish.rating.toFixed(1)} <Icon name="star" size={14} color="#facc15" /></Text>
                </View>

                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Ingrédients:</Text>
                  {selectedDish.ingredients.map((ing, i) => {
                    const info = getIngredientInfo(ing.ingredientId);
                    return (
                      <View key={i} style={styles.modalIngredientItem}>
                        {info?.image && <Image source={{ uri: info.image }} style={styles.modalIngredientImage} />}
                        <Text style={styles.modalIngredientText}>{info?.name || 'Inconnu'} - {ing.quantity} {ing.unit}</Text>
                      </View>
                    );
                  })}
                </View>

                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Informations nutritionnelles:</Text>
                  <Text style={styles.modalDetailText}>Calories: {selectedDish.nutritionalInfo.calories}</Text>
                  <Text style={styles.modalDetailText}>Protéines: {selectedDish.nutritionalInfo.protein}g</Text>
                  <Text style={styles.modalDetailText}>Glucides: {selectedDish.nutritionalInfo.carbs}g</Text>
                  <Text style={styles.modalDetailText}>Lipides: {selectedDish.nutritionalInfo.fat}g</Text>
                </View>

                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>Préférences alimentaires:</Text>
                  <View style={styles.dietaryFlagsBadgeContainer}>
                    {selectedDish.dietaryFlags.vegetarian && <Text style={styles.modalBadgeText}>Végétarien</Text>}
                    {selectedDish.dietaryFlags.halal && <Text style={styles.modalBadgeText}>Halal</Text>}
                    {selectedDish.dietaryFlags.glutenFree && <Text style={styles.modalBadgeText}>Sans gluten</Text>}
                    {selectedDish.dietaryFlags.sportFriendly && <Text style={styles.modalBadgeText}>Sport</Text>}
                  </View>
                </View>

              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      <Toast />
    </PaperProvider>
  );
};

const styles = StyleSheet.create({
  scrollViewContainer: {
    padding: 16,
    backgroundColor: '#f8fafc', // Light grey background
    flexGrow: 1, // Allows content to grow and scroll
  },
  headerContainer: {
    flexDirection: 'column',
    marginBottom: 24,
    alignItems: 'flex-start', // Align start for single column on small screens
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a202c', // Gray-900
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#4a5568', // Gray-600
    marginBottom: 16,
  },
  addButton: {
    backgroundColor: '#059669', // Emerald-600
    borderRadius: 8,
    paddingVertical: 4, // Adjust padding for button height
    paddingHorizontal: 12,
  },
  addButtonLabel: {
    color: '#fff',
    fontSize: 16,
  },
  filterCard: {
    marginBottom: 24,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
  },
  filterRow: {
    flexDirection: 'column', // Stack on small screens
    gap: 16, // Spacing between filter items
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
    flex: 1, // Takes available space
  },
  searchIcon: {
    position: 'absolute',
    left: 12,
    zIndex: 1, // Ensure icon is above text input
  },
  searchInput: {
    flex: 1,
    paddingLeft: 40, // Space for icon
    height: 48, // Standard input height
  },
  pickerContainer: {
    borderColor: '#d1d5db', // Gray-300
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden', // Ensures picker content stays within bounds
    height: 48, // Match text input height
    justifyContent: 'center',
  },
  picker: {
    height: 48,
    width: '100%',
    color: '#1a202c',
  },
  formCard: {
    borderColor: '#a7f3d0', // Emerald-200
    borderWidth: 1,
    backgroundColor: '#ecfdf5', // Emerald-50
    marginBottom: 24,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
  },
  formCardHeader: {
    backgroundColor: '#d1fae5', // Emerald-100
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  formCardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#065f46', // Emerald-800
  },
  closeFormButton: {
    padding: 4,
    borderRadius: 999, // Circular
  },
  formScrollView: {
    maxHeight: 600, // Limit form height to allow scrolling within the card
  },
  formSection: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151', // Gray-700
    marginBottom: 8,
  },
  subLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 4,
  },
  textInput: {
    backgroundColor: '#fff',
    height: 48,
  },
  textArea: {
    backgroundColor: '#fff',
    minHeight: 100, // For multiline text input
    textAlignVertical: 'top', // Align text to top
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'flex-end', // Align items to the bottom
    marginBottom: 12,
    gap: 8, // Space between elements in a row
  },
  ingredientPickerContainer: {
    flex: 1, // Takes available space
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
    height: 48,
    justifyContent: 'center',
  },
  ingredientQuantityInput: {
    width: 80, // Fixed width for quantity
    height: 48,
  },
  ingredientUnitPickerContainer: {
    width: 100, // Fixed width for unit picker
    borderColor: '#d1d5db',
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
    height: 48,
    justifyContent: 'center',
  },
  removeIngredientButton: {
    backgroundColor: '#ef4444', // Red-500
    borderRadius: 8,
    padding: 10,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nutritionalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16, // Space between nutritional items
  },
  nutritionalItem: {
    width: '48%', // Two columns
  },
  dietaryFlagsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16, // Space between checkboxes
    marginTop: 12,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkboxLabel: {
    fontSize: 16,
    color: '#374151',
  },
  formActions: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 24,
  },
  saveButton: {
    backgroundColor: '#059669', // Emerald-600
    borderRadius: 8,
  },
  saveButtonLabel: {
    color: '#fff',
    fontSize: 16,
  },
  dishesGrid: {
    flexDirection: 'column', // Stack vertically by default for mobile
    gap: 24, // Space between cards
    marginBottom: 24,
  },
  dishCard: {
    borderRadius: 8,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.23,
    shadowRadius: 2.62,
  },
  dishHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  dishTitleSection: {
    flex: 1,
  },
  dishTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 4,
  },
  dishMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginTop: 4,
  },
  dishMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dishMetaText: {
    fontSize: 14,
    color: '#6b7280',
  },
  dishBadges: {
    flexDirection: 'column',
    gap: 8,
    alignItems: 'flex-end',
  },
  badge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 999, // Fully rounded
  },
  badgeApproved: {
    backgroundColor: '#d1fae5', // Green-100
  },
  badgeApprovedText: {
    color: '#065f46', // Green-800
    fontSize: 12,
    fontWeight: '500',
  },
  badgePending: {
    backgroundColor: '#fef3c7', // Yellow-100
  },
  badgePendingText: {
    color: '#92400e', // Yellow-800
    fontSize: 12,
    fontWeight: '500',
  },
  badgeOutline: {
    borderWidth: 1,
    borderColor: '#d1d5db', // Gray-300
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 999,
  },
  badgeOutlineText: {
    color: '#4a5568', // Gray-600
    fontSize: 12,
  },
  dishImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 16,
  },
  placeholderImageContainer: {
    width: '100%',
    height: 200,
    backgroundColor: '#e5e7eb', // Gray-200
    borderRadius: 8,
    marginBottom: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dishDescription: {
    fontSize: 14,
    color: '#4a5568',
    marginBottom: 16,
  },
  ingredientsSection: {
    marginBottom: 16,
  },
  ingredientsHeader: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1a202c',
    marginBottom: 8,
  },
  ingredientsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8, // Small gap between ingredients
  },
  ingredientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb', // Gray-50
    borderRadius: 4,
    padding: 8,
    flexGrow: 1, // Allow items to grow to fill space
    minWidth: '48%', // Approx two columns
    maxWidth: '49%', // Prevent overflow due to gap
  },
  ingredientImage: {
    width: 32,
    height: 32,
    borderRadius: 4,
    marginRight: 8,
  },
  ingredientTextContainer: {
    flex: 1,
  },
  ingredientName: {
    fontSize: 12,
    fontWeight: '500',
    color: '#1a202c',
  },
  ingredientQuantity: {
    fontSize: 12,
    color: '#6b7280',
  },
  moreIngredients: {
    backgroundColor: '#e5e7eb', // Gray-100
    borderRadius: 4,
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
    flexGrow: 1,
    minWidth: '48%',
    maxWidth: '49%',
  },
  moreIngredientsText: {
    fontSize: 12,
    color: '#6b7280',
  },
  nutritionSection: {
    backgroundColor: '#f9fafb', // Gray-50
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  nutritionHeader: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1a202c',
    marginBottom: 8,
  },
  nutritionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  nutritionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '48%', // Two columns
    marginBottom: 4,
  },
  nutritionLabel: {
    fontSize: 12,
    color: '#4a5568',
  },
  nutritionValue: {
    fontSize: 12,
    fontWeight: '500',
    color: '#1a202c',
  },
  dietaryFlagsBadgeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginBottom: 16,
  },
  dishActions: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'flex-end', // Align buttons to the right
  },
  actionButton: {
    flex: 1, // Make "Voir" button expand
    borderColor: '#d1d5db', // Gray-300
  },
  approveButton: {
    backgroundColor: '#16a34a', // Green-600
    borderRadius: 8,
  },
  approveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  deleteButton: {
    backgroundColor: '#ef4444', // Red-500
    borderRadius: 8,
  },
  noDishesCard: {
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
  },
  noDishesContent: {
    paddingVertical: 48,
    alignItems: 'center',
  },
  noDishesIcon: {
    marginBottom: 16,
  },
  noDishesTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a202c',
    marginBottom: 8,
  },
  noDishesText: {
    fontSize: 14,
    color: '#4a5568',
    textAlign: 'center',
  },
  // Modal Styles
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)', // Dim background
  },
  modalView: {
    margin: 20,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 35,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    width: '90%', // Occupy most of the screen width
    maxHeight: '80%', // Limit modal height
  },
  modalCloseButton: {
    position: 'absolute',
    top: 15,
    right: 15,
    padding: 5,
    zIndex: 1,
  },
  modalContent: {
    width: '100%',
    paddingTop: 10,
    paddingBottom: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
    color: '#1a202c',
  },
  modalImage: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    marginBottom: 20,
  },
  placeholderImageContainerModal: {
    width: '100%',
    height: 200,
    backgroundColor: '#e5e7eb',
    borderRadius: 10,
    marginBottom: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalDescription: {
    fontSize: 16,
    color: '#4a5568',
    marginBottom: 20,
    textAlign: 'justify',
  },
  modalSection: {
    marginBottom: 15,
    width: '100%',
  },
  modalSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#1a202c',
  },
  modalDetailText: {
    fontSize: 15,
    color: '#4a5568',
    marginBottom: 5,
  },
  modalIngredientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    backgroundColor: '#f9fafb',
    padding: 8,
    borderRadius: 5,
  },
  modalIngredientImage: {
    width: 30,
    height: 30,
    borderRadius: 4,
    marginRight: 10,
  },
  modalIngredientText: {
    fontSize: 15,
    color: '#374151',
    flex: 1,
  },
  modalBadgeText: {
    fontSize: 14,
    backgroundColor: '#e0e7ff', // Light blue for generic badge
    color: '#3b82f6', // Blue color for text
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 5,
    marginRight: 5,
    marginBottom: 5,
  },
});

export default DishesManagement;