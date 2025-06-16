import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
  Platform,
  Modal,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import Toast from 'react-native-toast-message';
import { Ionicons } from '@expo/vector-icons';
import { db, collection, addDoc, getDocs, doc, updateDoc, deleteDoc } from '../services/firebase';

interface Dish {
  id: string;
  name: string;
  description: string;
  category: 'petit_dejeuner' | 'dejeuner' | 'diner';
  cookingTime: number;
  servings: number;
  difficulty: 'facile' | 'moyen' | 'difficile';
  image?: string;
  isFavorite: boolean;
  isVegetarian: boolean;
  isHalal: boolean;
  isGlutenFree: boolean;
  isSportFriendly: boolean;
  ingredients: { name: string; quantity: number; unit: string }[];
  instructions: string[];
  nutrition: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  approved: boolean;
  createdAt: string;
}

const MesPlats: React.FC = () => {
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newDish, setNewDish] = useState<Partial<Dish>>({
    name: '',
    description: '',
    category: 'dejeuner',
    cookingTime: 30,
    servings: 4,
    difficulty: 'moyen',
    image: '',
    isVegetarian: false,
    isHalal: false,
    isGlutenFree: false,
    isSportFriendly: false,
    ingredients: [],
    instructions: [],
    nutrition: { calories: 0, protein: 0, carbs: 0, fat: 0 },
  });

  const dishesCollectionRef = collection(db, 'dishes');

  const getDishes = async () => {
    try {
      const data = await getDocs(dishesCollectionRef);
      const fetchedDishes: Dish[] = data.docs.map((doc) => ({
        ...doc.data(),
        id: doc.id,
      })) as Dish[];
      setDishes(fetchedDishes);
    } catch (error) {
      console.error('Erreur lors de la récupération des plats :', error);
      Toast.show({ type: 'error', text1: 'Erreur lors du chargement des plats.' });
    }
  };

  useEffect(() => {
    getDishes();
  }, []);

  const filteredDishes = dishes.filter((dish) => {
    const matchesSearch =
      dish.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dish.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || dish.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === 'all' || dish.difficulty === selectedDifficulty;
    const matchesFavorites = !showFavoritesOnly || dish.isFavorite;
    return matchesSearch && matchesCategory && matchesDifficulty && matchesFavorites;
  });

  const handleAddDish = async () => {
    if (!newDish.name || !newDish.description) {
      Toast.show({ type: 'error', text1: 'Veuillez remplir les champs obligatoires' });
      return;
    }
    try {
      const dishToAdd: Omit<Dish, 'id'> = {
        ...newDish as Omit<Dish, 'id'>,
        isFavorite: false,
        approved: false,
        createdAt: new Date().toISOString().split('T')[0],
        ingredients: [],
        instructions: [],
        nutrition: newDish.nutrition || { calories: 0, protein: 0, carbs: 0, fat: 0 },
      };
      await addDoc(dishesCollectionRef, dishToAdd);
      Toast.show({ type: 'success', text1: 'Plat ajouté avec succès' });
      setIsModalOpen(false);
      setNewDish({
        name: '',
        description: '',
        category: 'dejeuner',
        cookingTime: 30,
        servings: 4,
        difficulty: 'moyen',
        image: '',
        isVegetarian: false,
        isHalal: false,
        isGlutenFree: false,
        isSportFriendly: false,
        ingredients: [],
        instructions: [],
        nutrition: { calories: 0, protein: 0, carbs: 0, fat: 0 },
      });
      getDishes();
    } catch (error) {
      console.error('Erreur lors de l’ajout du plat :', error);
      Toast.show({ type: 'error', text1: 'Erreur lors de l’ajout du plat.' });
    }
  };

  const toggleFavorite = async (dishId: string, currentFavoriteStatus: boolean) => {
    try {
      const dishDoc = doc(db, 'dishes', dishId);
      await updateDoc(dishDoc, { isFavorite: !currentFavoriteStatus });
      Toast.show({ type: 'success', text1: 'Favoris mis à jour' });
      getDishes();
    } catch (error) {
      console.error('Erreur lors de la mise à jour des favoris :', error);
      Toast.show({ type: 'error', text1: 'Erreur lors de la mise à jour des favoris.' });
    }
  };

  const deleteDish = async (dishId: string) => {
    try {
      const dishDoc = doc(db, 'dishes', dishId);
      await deleteDoc(dishDoc);
      Toast.show({ type: 'success', text1: 'Plat supprimé' });
      getDishes();
    } catch (error) {
      console.error('Erreur lors de la suppression du plat :', error);
      Toast.show({ type: 'error', text1: 'Erreur lors de la suppression du plat.' });
    }
  };

  const getCategoryLabel = (category: string) => {
    const labels = {
      petit_dejeuner: 'Petit-déjeuner',
      dejeuner: 'Déjeuner',
      diner: 'Dîner',
    };
    return labels[category as keyof typeof labels] || category;
  };

  const renderDish = ({ item: dish }: { item: Dish }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.imageContainer}>
          {dish.image ? (
            <Image source={{ uri: dish.image }} style={styles.dishImage} />
          ) : (
            <Ionicons name="image" size={48} color="#9CA3AF" />
          )}
        </View>
        <View style={styles.cardTitleContainer}>
          <Text style={styles.cardTitle}>{dish.name}</Text>
          <TouchableOpacity onPress={() => toggleFavorite(dish.id, dish.isFavorite)}>
            <Ionicons
              name={dish.isFavorite ? 'heart' : 'heart-outline'}
              size={24}
              color={dish.isFavorite ? '#EF4444' : '#9CA3AF'}
            />
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.description} numberOfLines={2}>
          {dish.description}
        </Text>
        <View style={styles.badgeContainer}>
          <View style={[styles.badge, { backgroundColor: '#E5E7EB' }]}>
            <Text style={styles.badgeText}>{getCategoryLabel(dish.category)}</Text>
          </View>
          <View
            style={[
              styles.badge,
              {
                backgroundColor:
                  dish.difficulty === 'facile'
                    ? '#DCFCE7'
                    : dish.difficulty === 'moyen'
                    ? '#FEF3C7'
                    : '#FEE2E2',
              },
            ]}
          >
            <Text style={styles.badgeText}>{dish.difficulty}</Text>
          </View>
          {!dish.approved && (
            <View style={[styles.badge, { borderColor: '#F59E0B', borderWidth: 1 }]}>
              <Text style={[styles.badgeText, { color: '#F59E0B' }]}>En attente</Text>
            </View>
          )}
        </View>
        <View style={styles.infoContainer}>
          <View style={styles.infoItem}>
            <Ionicons name="time-outline" size={16} color="#6B7280" />
            <Text style={styles.infoText}>{dish.cookingTime} min</Text>
          </View>
          <View style={styles.infoItem}>
            <Ionicons name="people-outline" size={16} color="#6B7280" />
            <Text style={styles.infoText}>{dish.servings} pers.</Text>
          </View>
        </View>
        <View style={styles.badgeContainer}>
          {dish.isVegetarian && (
            <View style={[styles.badge, { borderColor: '#22C55E', borderWidth: 1 }]}>
              <Text style={[styles.badgeText, { color: '#22C55E' }]}>Végétarien</Text>
            </View>
          )}
          {dish.isHalal && (
            <View style={[styles.badge, { borderColor: '#2563EB', borderWidth: 1 }]}>
              <Text style={[styles.badgeText, { color: '#2563EB' }]}>Halal</Text>
            </View>
          )}
          {dish.isGlutenFree && (
            <View style={[styles.badge, { borderColor: '#F97316', borderWidth: 1 }]}>
              <Text style={[styles.badgeText, { color: '#F97316' }]}>Sans gluten</Text>
            </View>
          )}
          {dish.isSportFriendly && (
            <View style={[styles.badge, { borderColor: '#A78BFA', borderWidth: 1 }]}>
              <Text style={[styles.badgeText, { color: '#A78BFA' }]}>Sport</Text>
            </View>
          )}
        </View>
        <View style={styles.footer}>
          <Text style={styles.calories}>{dish.nutrition.calories} cal</Text>
          <View style={styles.actions}>
            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="pencil" size={20} color="#4B5563" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={() => deleteDish(dish.id)}>
              <Ionicons name="trash" size={20} color="#EF4444" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mes Plats</Text>
        <Text style={styles.subtitle}>Gérez votre collection de recettes</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => setIsModalOpen(true)}>
          <Ionicons name="add" size={20} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Ajouter un plat</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.filters}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#9CA3AF" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher un plat..."
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
        </View>
        <Picker
          selectedValue={selectedCategory}
          onValueChange={setSelectedCategory}
          style={styles.picker}
        >
          <Picker.Item label="Toutes les catégories" value="all" />
          <Picker.Item label="Petit-déjeuner" value="petit_dejeuner" />
          <Picker.Item label="Déjeuner" value="dejeuner" />
          <Picker.Item label="Dîner" value="diner" />
        </Picker>
        <Picker
          selectedValue={selectedDifficulty}
          onValueChange={setSelectedDifficulty}
          style={styles.picker}
        >
          <Picker.Item label="Toutes difficultés" value="all" />
          <Picker.Item label="Facile" value="facile" />
          <Picker.Item label="Moyen" value="moyen" />
          <Picker.Item label="Difficile" value="difficile" />
        </Picker>
        <TouchableOpacity
          style={[styles.favoriteButton, showFavoritesOnly && styles.favoriteButtonActive]}
          onPress={() => setShowFavoritesOnly(!showFavoritesOnly)}
        >
          <Ionicons
            name={showFavoritesOnly ? 'heart' : 'heart-outline'}
            size={20}
            color={showFavoritesOnly ? '#FFFFFF' : '#4B5563'}
          />
          <Text
            style={[
              styles.favoriteButtonText,
              showFavoritesOnly && styles.favoriteButtonTextActive,
            ]}
          >
            Favoris
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredDishes}
        renderItem={renderDish}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="restaurant" size={64} color="#9CA3AF" />
            <Text style={styles.emptyTitle}>Aucun plat trouvé</Text>
            <Text style={styles.emptyText}>
              {searchTerm || selectedCategory !== 'all' || selectedDifficulty !== 'all' || showFavoritesOnly
                ? 'Aucun plat ne correspond à vos critères de recherche.'
                : 'Vous n’avez pas encore ajouté de plats.'}
            </Text>
            <TouchableOpacity style={styles.addButton} onPress={() => setIsModalOpen(true)}>
              <Ionicons name="add" size={20} color="#FFFFFF" />
              <Text style={styles.addButtonText}>Ajouter votre premier plat</Text>
            </TouchableOpacity>
          </View>
        }
      />

      <Modal visible={isModalOpen} animationType="slide" transparent={true}>
        <View style={styles.modalContainer}>
          <ScrollView contentContainerStyle={styles.modalContent}>
            <Text style={styles.modalTitle}>Ajouter un nouveau plat</Text>
            <Text style={styles.label}>Nom du plat *</Text>
            <TextInput
              style={styles.input}
              value={newDish.name || ''}
              onChangeText={(text) => setNewDish({ ...newDish, name: text })}
              placeholder="Ex: Salade César"
            />
            <Text style={styles.label}>Catégorie *</Text>
            <Picker
              selectedValue={newDish.category}
              onValueChange={(value) => setNewDish({ ...newDish, category: value })}
              style={styles.inputPicker}
            >
              <Picker.Item label="Petit-déjeuner" value="petit_dejeuner" />
              <Picker.Item label="Déjeuner" value="dejeuner" />
              <Picker.Item label="Dîner" value="diner" />
            </Picker>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={newDish.description || ''}
              onChangeText={(text) => setNewDish({ ...newDish, description: text })}
              placeholder="Décrivez votre plat..."
              multiline
            />
            <Text style={styles.label}>Temps de cuisson (min)</Text>
            <TextInput
              style={styles.input}
              value={newDish.cookingTime?.toString() || '0'}
              onChangeText={(text) => setNewDish({ ...newDish, cookingTime: Number(text) })}
              keyboardType="numeric"
            />
            <Text style={styles.label}>Nombre de portions</Text>
            <TextInput
              style={styles.input}
              value={newDish.servings?.toString() || '0'}
              onChangeText={(text) => setNewDish({ ...newDish, servings: Number(text) })}
              keyboardType="numeric"
            />
            <Text style={styles.label}>Difficulté</Text>
            <Picker
              selectedValue={newDish.difficulty}
              onValueChange={(value) => setNewDish({ ...newDish, difficulty: value })}
              style={styles.inputPicker}
            >
              <Picker.Item label="Facile" value="facile" />
              <Picker.Item label="Moyen" value="moyen" />
              <Picker.Item label="Difficile" value="difficile" />
            </Picker>
            <Text style={styles.label}>URL de l’image</Text>
            <TextInput
              style={styles.input}
              value={newDish.image || ''}
              onChangeText={(text) => setNewDish({ ...newDish, image: text })}
              placeholder="https://example.com/image.jpg"
            />
            <Text style={styles.label}>Régimes alimentaires</Text>
            <View style={styles.checkboxContainer}>
              <TouchableOpacity
                style={styles.checkbox}
                onPress={() =>
                  setNewDish({ ...newDish, isVegetarian: !newDish.isVegetarian })
                }
              >
                <Ionicons
                  name={newDish.isVegetarian ? 'checkbox' : 'square-outline'}
                  size={24}
                  color="#22C55E"
                />
                <Text style={styles.checkboxLabel}>Végétarien</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.checkbox}
                onPress={() => setNewDish({ ...newDish, isHalal: !newDish.isHalal })}
              >
                <Ionicons
                  name={newDish.isHalal ? 'checkbox' : 'square-outline'}
                  size={24}
                  color="#2563EB"
                />
                <Text style={styles.checkboxLabel}>Halal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.checkbox}
                onPress={() =>
                  setNewDish({ ...newDish, isGlutenFree: !newDish.isGlutenFree })
                }
              >
                <Ionicons
                  name={newDish.isGlutenFree ? 'checkbox' : 'square-outline'}
                  size={24}
                  color="#F97316"
                />
                <Text style={styles.checkboxLabel}>Sans gluten</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.checkbox}
                onPress={() =>
                  setNewDish({ ...newDish, isSportFriendly: !newDish.isSportFriendly })
                }
              >
                <Ionicons
                  name={newDish.isSportFriendly ? 'checkbox' : 'square-outline'}
                  size={24}
                  color="#A78BFA"
                />
                <Text style={styles.checkboxLabel}>Sport</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.note}>
              La gestion des ingrédients et des instructions n’est pas encore implémentée dans ce
              formulaire d’ajout.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setIsModalOpen(false)}
              >
                <Text style={styles.cancelButtonText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.submitButton} onPress={handleAddDish}>
                <Text style={styles.submitButtonText}>Ajouter le plat</Text>
              </TouchableOpacity>
            </View>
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
    padding: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 16,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#22C55E',
    padding: 12,
    borderRadius: 8,
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  filters: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingHorizontal: 8,
    marginBottom: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    padding: 8,
    fontSize: 16,
  },
  picker: {
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    marginBottom: 12,
  },
  favoriteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    justifyContent: 'center',
  },
  favoriteButtonActive: {
    backgroundColor: '#EF4444',
    borderColor: '#EF4444',
  },
  favoriteButtonText: {
    fontSize: 16,
    color: '#4B5563',
    marginLeft: 8,
  },
  favoriteButtonTextActive: {
    color: '#FFFFFF',
  },
  list: {
    padding: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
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
  cardHeader: {
    padding: 16,
  },
  imageContainer: {
    height: 150,
    backgroundColor: '#E5E7EB',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  dishImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  cardTitleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  cardContent: {
    padding: 16,
    paddingTop: 0,
  },
  description: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
  },
  badgeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  badge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 8,
  },
  badgeText: {
    fontSize: 12,
    color: '#374151',
  },
  infoContainer: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  infoText: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  calories: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  actions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 8,
    marginLeft: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginTop: 16,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 16,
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
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  inputPicker: {
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    marginBottom: 16,
  },
  checkboxContainer: {
    marginBottom: 16,
  },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  checkboxLabel: {
    fontSize: 16,
    color: '#374151',
    marginLeft: 8,
  },
  note: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  cancelButton: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    marginRight: 8,
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#4B5563',
  },
  submitButton: {
    padding: 12,
    backgroundColor: '#22C55E',
    borderRadius: 8,
  },
  submitButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

export default MesPlats;