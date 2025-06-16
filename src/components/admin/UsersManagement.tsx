import React, { useState, useEffect, useCallback, createContext, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert as RNAlert, // Renommage pour éviter le conflit avec Alert de Lucide
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather'; // Exemple : icônes Feather

// Importe les fonctions Firebase de ton fichier de service
// Assure-toi que ces exports sont corrects depuis '../../services/firebase'
import {
  db,
  doc,
  onSnapshot,
  setDoc,
  deleteDoc,
  auth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
  User as FirebaseUser, // Renomme User pour éviter le conflit
} from '../../services/firebase'; // Ajuste ce chemin

// --- Définition du AuthContext (simplifié pour cet exemple) ---
interface AuthContextType {
  user: FirebaseUser | null;
  // Tu pourrais ajouter ici d'autres états ou fonctions d'authentification si nécessaire
}

// Crée un contexte par défaut qui sera utilisé si le provider n'est pas enveloppé
const AuthContext = createContext<AuthContextType>({ user: null });

// Hook personnalisé pour utiliser le contexte d'authentification
const useAuth = () => useContext(AuthContext);

// --- Interface du profil utilisateur ---
interface UserProfile {
  id: string; // Ce sera l'UID de Firebase Auth
  name: string;
  email: string;
  status: 'Actif' | 'Inactif';
  joined: string; // Chaîne ISO 'YYYY-MM-DD'
  dietPreference: string;
  householdSize: number;
}

// Composants UI de base (remplacent Card, Button, Badge, Alert de shadcn/ui)
// Dans une vraie application, tu utiliseras probablement une bibliothèque UI pour React Native
const Card: React.FC<{ children: React.ReactNode; style?: any }> = ({ children, style }) => (
  <View style={[styles.card, style]}>{children}</View>
);

const CardContent: React.FC<{ children: React.ReactNode; style?: any }> = ({ children, style }) => (
  <View style={[styles.cardContent, style]}>{children}</View>
);

const CardHeader: React.FC<{ children: React.ReactNode; style?: any }> = ({ children, style }) => (
  <View style={[styles.cardHeader, style]}>{children}</View>
);

const CardTitle: React.FC<{ children: React.ReactNode; style?: any }> = ({ children, style }) => (
  <Text style={[styles.cardTitle, style]}>{children}</Text>
);

const Button: React.FC<{
  children: React.ReactNode;
  onPress: () => void;
  style?: any;
  variant?: 'outline' | 'destructive' | 'primary';
  size?: 'sm';
}> = ({ children, onPress, style, variant = 'primary', size }) => {
  let buttonStyle = styles.buttonPrimary;
  let textStyle = styles.buttonText;

  if (variant === 'outline') {
    buttonStyle = styles.buttonOutline;
    textStyle = styles.buttonTextOutline;
  } else if (variant === 'destructive') {
    buttonStyle = styles.buttonDestructive;
    textStyle = styles.buttonText;
  }

  if (size === 'sm') {
    buttonStyle = { ...buttonStyle, ...styles.buttonSmall };
  }

  return (
    <TouchableOpacity onPress={onPress} style={[buttonStyle, style]}>
      {/* Assure-toi que les enfants sont adaptés, par exemple pour les icônes */}
      {React.Children.map(children, child =>
        React.isValidElement(child) && child.type === Icon ? React.cloneElement(child, { size: size === 'sm' ? 16 : 20, color: textStyle.color || '#fff' }) : child
      )}
      {children}
    </TouchableOpacity>
  );
};

const Badge: React.FC<{ children: React.ReactNode; style?: any }> = ({ children, style }) => (
  <View style={[styles.badge, style]}>
    <Text style={styles.badgeText}>{children}</Text>
  </View>
);

const UsersManagement: React.FC = () => {
  const { user } = useAuth(); // Obtient l'utilisateur authentifié depuis AuthContext
  const currentUserId = user?.uid; // Obtient l'UID de l'utilisateur actuel

  const [currentUserProfile, setCurrentUserProfile] = useState<UserProfile | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false); // Pour suivre si l'état d'auth est connu
  const [isLoadingProfile, setIsLoadingProfile] = useState(true); // Pour suivre le chargement du profil

  // --- Écouteur d'état d'authentification Firebase ---
  useEffect(() => {
    // Vérifie si __initial_auth_token est défini dans l'environnement global (comme Canvas)
    // Sinon, il faudrait le gérer via des props ou d'autres mécanismes pour React Native CLI pur.
    const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (authUser) => {
      if (initialAuthToken && !authUser) {
        try {
          await signInWithCustomToken(auth, initialAuthToken);
        } catch (error) {
          console.error("Erreur lors de la connexion avec le jeton personnalisé :", error);
          try {
            await signInAnonymously(auth);
          } catch (anonError) {
            console.error("Erreur lors de la connexion anonyme après échec du jeton :", anonError);
          }
        }
      } else if (!authUser && !initialAuthToken) {
        try {
          await signInAnonymously(auth);
        } catch (error) {
          console.error("Erreur lors de la connexion anonyme :", error);
        }
      }
      setIsAuthReady(true);
    });
    return () => unsubscribeAuth();
  }, []);

  // --- Récupération des données du profil utilisateur depuis Firestore (écouteur en temps réel) ---
  useEffect(() => {
    if (!currentUserId || !isAuthReady) {
      setCurrentUserProfile(null);
      setIsLoadingProfile(false);
      return;
    }

    setIsLoadingProfile(true);
    const userDocRef = doc(db, 'users', currentUserId);

    const unsubscribeFirestore = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        const profile: UserProfile = {
          id: docSnap.id,
          name: data.name || user?.displayName || user?.email?.split('@')[0] || 'Nom Inconnu',
          email: data.email || user?.email || 'Email Inconnu',
          status: data.status || 'Actif',
          joined: data.joined || new Date().toISOString().split('T')[0],
          dietPreference: data.dietPreference || 'Non spécifié',
          householdSize: data.householdSize || 1,
        };
        setCurrentUserProfile(profile);
      } else {
        console.log("Aucun profil utilisateur trouvé, création d'un profil par défaut...");
        const defaultProfile: UserProfile = {
          id: currentUserId,
          name: user?.displayName || user?.email?.split('@')[0] || 'Nouvel Utilisateur',
          email: user?.email || 'email@example.com',
          status: 'Actif',
          joined: new Date().toISOString().split('T')[0],
          dietPreference: 'Omnivore',
          householdSize: 1,
        };
        setDoc(userDocRef, defaultProfile)
          .then(() => {
            console.log("Profil utilisateur par défaut créé avec succès.");
            setCurrentUserProfile(defaultProfile);
            Toast.show({
              type: 'success',
              text1: 'Profil utilisateur créé.',
            });
          })
          .catch(error => {
            console.error("Erreur lors de la création du profil utilisateur par défaut :", error);
            Toast.show({
              type: 'error',
              text1: 'Erreur',
              text2: 'Erreur lors de la création du profil utilisateur.',
            });
          });
      }
      setIsLoadingProfile(false);
    }, (error) => {
      console.error("Erreur lors du chargement du profil utilisateur :", error);
      Toast.show({
        type: 'error',
        text1: 'Erreur',
        text2: 'Impossible de charger le profil utilisateur.',
      });
      setIsLoadingProfile(false);
    });

    return () => unsubscribeFirestore();
  }, [currentUserId, isAuthReady, user]);

  // --- Actions ---

  const onGenerateShoppingList = useCallback(() => {
    Toast.show({
      type: 'info',
      text1: 'Génération de liste',
      text2: 'Génération de la liste de courses pour votre profil...',
    });
    // Dans une vraie application, cela pourrait naviguer vers une page
    // de création de liste de courses pré-remplie ou déclencher une Cloud Function.
  }, []);

  const onDeleteUser = useCallback(async () => {
    if (!currentUserId) {
      Toast.show({
        type: 'error',
        text1: 'Erreur',
        text2: 'Vous devez être connecté pour supprimer votre profil.',
      });
      return;
    }

    RNAlert.alert( // Utilise RNAlert pour la confirmation native
      "Supprimer le profil",
      "Êtes-vous sûr de vouloir supprimer votre profil ? Cette action est irréversible.",
      [
        {
          text: "Annuler",
          onPress: () => console.log("Suppression annulée"),
          style: "cancel"
        },
        { text: "Supprimer", onPress: async () => {
          try {
            await deleteDoc(doc(db, 'users', currentUserId));
            Toast.show({
              type: 'success',
              text1: 'Succès',
              text2: 'Votre profil a été supprimé.',
            });
            // Déconnexion de l'utilisateur après la suppression du profil si nécessaire
            // auth.signOut();
          } catch (error) {
            console.error("Erreur lors de la suppression du profil :", error);
            Toast.show({
              type: 'error',
              text1: 'Erreur',
              text2: 'Erreur lors de la suppression de votre profil.',
            });
          }
        }},
      ],
      { cancelable: false }
    );
  }, [currentUserId]);

  // --- Rendu conditionnel ---
  if (!isAuthReady || isLoadingProfile) {
    return (
      <Card style={styles.loadingCard}>
        <CardContent style={styles.loadingContent}>
          <ActivityIndicator size="large" color="#0000ff" />
          <Text style={styles.loadingText}>Chargement du profil utilisateur...</Text>
        </CardContent>
      </Card>
    );
  }

  if (!currentUserProfile) {
    return (
      <Card style={styles.noProfileCard}>
        <CardContent style={styles.noProfileContent}>
          <Text style={styles.noProfileText}>Aucun profil utilisateur trouvé ou vous n'êtes pas connecté.</Text>
          {/* Tu pourrais ajouter ici un bouton de connexion/inscription */}
        </CardContent>
      </Card>
    );
  }

  // Si currentUserProfile existe, affiche-le dans une structure de tableau simplifiée
  return (
    <Card style={styles.profileCard}>
      <CardContent style={styles.profileCardContent}>
        <View style={styles.tableHeader}>
          <Text style={styles.tableHeaderText}>Utilisateur</Text>
          <Text style={styles.tableHeaderText}>Email</Text>
          <Text style={styles.tableHeaderText}>Régime</Text>
          <Text style={styles.tableHeaderText}>Foyer</Text>
          <Text style={styles.tableHeaderText}>Statut</Text>
          <Text style={styles.tableHeaderTextRight}>Actions</Text>
        </View>
        <View style={styles.tableRow}>
          <View style={styles.tableCellUser}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {currentUserProfile.name.split(' ').map(n => n[0]).join('')}
              </Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{currentUserProfile.name}</Text>
            </View>
          </View>
          <Text style={styles.tableCell}>{currentUserProfile.email}</Text>
          <Text style={styles.tableCell}>{currentUserProfile.dietPreference}</Text>
          <Text style={styles.tableCell}>
            {currentUserProfile.householdSize} personne{currentUserProfile.householdSize > 1 ? 's' : ''}
          </Text>
          <View style={styles.tableCell}>
            <Badge
              style={
                currentUserProfile.status === 'Actif'
                  ? styles.badgeActive
                  : styles.badgeInactive
              }
            >
              <Text style={styles.badgeText}>{currentUserProfile.status}</Text>
            </Badge>
          </View>
          <View style={styles.tableCellActions}>
            <Button
              variant="outline"
              size="sm"
              onPress={onGenerateShoppingList}
              style={styles.actionButtonMargin}
            >
              <Icon name="shopping-cart" size={16} color="#333" />
              <Text style={styles.actionButtonText}>Générer liste</Text>
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onPress={onDeleteUser}
            >
              <Icon name="trash-2" size={16} color="#fff" />
              <Text style={styles.actionButtonText}>Supprimer</Text>
            </Button>
          </View>
        </View>
      </CardContent>
    </Card>
  );
};

// --- Styles React Native ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f8f8f8',
  },
  loadingCard: {
    padding: 24, // p-6
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingContent: {
    flexDirection: 'column',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#4a5568', // gray-600
  },
  noProfileCard: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noProfileContent: {
    flexDirection: 'column',
    alignItems: 'center',
  },
  noProfileText: {
    fontSize: 16,
    color: '#4a5568',
    textAlign: 'center',
  },
  profileCard: {
    // Styles pour la Card principale
    margin: 16, // Espacement global
  },
  profileCardContent: {
    padding: 0, // p-0 pour le parent du "tableau"
    overflow: 'hidden', // Pour gérer les bords arrondis des enfants
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f7fafc', // bg-gray-50
    paddingVertical: 12, // py-3
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0', // divide-gray-200
  },
  tableHeaderText: {
    flex: 1, // Pour répartir l'espace
    paddingHorizontal: 16, // px-6
    fontSize: 10, // text-xs
    fontWeight: 'bold', // font-medium
    color: '#718096', // text-gray-500
    textTransform: 'uppercase', // uppercase
    letterSpacing: 0.5, // tracking-wider
  },
  tableHeaderTextRight: {
    flex: 1,
    paddingHorizontal: 16,
    fontSize: 10,
    fontWeight: 'bold',
    color: '#718096',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    textAlign: 'right', // aligné à droite
  },
  tableRow: {
    flexDirection: 'row',
    backgroundColor: '#fff', // bg-white
    paddingVertical: 16, // py-4
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0', // divide-gray-200
    alignItems: 'center',
    // hover:bg-gray-50 n'est pas directement applicable en RN sans librairie
  },
  tableCell: {
    flex: 1,
    paddingHorizontal: 16, // px-6
    fontSize: 14, // text-sm
    color: '#4a5568', // text-gray-500
    flexWrap: 'wrap', // Permet au texte de passer à la ligne
  },
  tableCellUser: {
    flex: 1,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 40, // w-10
    height: 40, // h-10
    borderRadius: 20, // rounded-full
    backgroundColor: '#6b46c1', // Simplification du gradient from-blue-500 to-purple-500
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#fff',
    fontWeight: '600', // font-semibold
  },
  userInfo: {
    marginLeft: 16, // ml-4
  },
  userName: {
    fontSize: 14,
    fontWeight: '500', // font-medium
    color: '#1a202c', // text-gray-900
  },
  badge: {
    paddingHorizontal: 12, // px-3
    paddingVertical: 4, // py-1
    borderRadius: 9999, // rounded-full
    alignSelf: 'flex-start', // Important pour que le badge ne prenne pas toute la largeur
  },
  badgeText: {
    fontSize: 12, // text-xs
    fontWeight: '500', // font-medium
  },
  badgeActive: {
    backgroundColor: '#d1fae5', // bg-green-100
  },
  badgeInactive: {
    backgroundColor: '#e2e8f0', // bg-gray-100
  },
  tableCellActions: {
    flex: 1,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'flex-end', // text-right
    alignItems: 'center',
    gap: 8, // gap-2
  },
  actionButtonMargin: {
    marginRight: 8, // mr-2
  },
  actionButtonText: {
    marginLeft: 4, // Ajoute un petit espace entre l'icône et le texte
    fontWeight: '600',
    fontSize: 14,
  },
  buttonPrimary: {
    backgroundColor: '#3b82f6', // Exemple de couleur primaire
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    flexDirection: 'row', // Pour l'icône et le texte
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonOutline: {
    backgroundColor: '#fff',
    borderColor: '#cbd5e0',
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDestructive: {
    backgroundColor: '#ef4444', // Exemple de couleur destructive
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  buttonTextOutline: {
    color: '#333',
    fontWeight: '600',
  },
  buttonSmall: {
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
});

export default UsersManagement;

// --- Configurer le Toast pour react-native-toast-message ---
// Ceci doit être défini une seule fois dans ton App.tsx ou au niveau racine.
// Exemple de configuration (tu peux l'étendre selon tes besoins) :
export const toastConfig = {
  success: ({ text1, text2, props }: any) => (
    <View style={{ height: 60, width: '90%', backgroundColor: 'green', borderRadius: 10, padding: 10, justifyContent: 'center' }}>
      <Text style={{ color: 'white', fontWeight: 'bold' }}>{text1}</Text>
      <Text style={{ color: 'white' }}>{text2}</Text>
    </View>
  ),
  error: ({ text1, text2, props }: any) => (
    <View style={{ height: 60, width: '90%', backgroundColor: 'red', borderRadius: 10, padding: 10, justifyContent: 'center' }}>
      <Text style={{ color: 'white', fontWeight: 'bold' }}>{text1}</Text>
      <Text style={{ color: 'white' }}>{text2}</Text>
    </View>
  ),
  info: ({ text1, text2, props }: any) => (
    <View style={{ height: 60, width: '90%', backgroundColor: 'blue', borderRadius: 10, padding: 10, justifyContent: 'center' }}>
      <Text style={{ color: 'white', fontWeight: 'bold' }}>{text1}</Text>
      <Text style={{ color: 'white' }}>{text2}</Text>
    </View>
  ),
};

// --- Exemple d'utilisation dans ton App.tsx ---
// Importe les dépendances
// import React, { useState, useEffect } from 'react';
// import { Text, View } from 'react-native';
// import { getAuth, onAuthStateChanged, signInAnonymously, signInWithCustomToken } from 'firebase/auth'; // Assure-toi d'importer auth ici
// import { initializeApp } from 'firebase/app'; // Si tu n'as pas déjà init. Firebase
// import UsersManagement, { AuthContext, toastConfig } from './src/components/UsersManagement'; // Ajuste le chemin
// import Toast from 'react-native-toast-message';

// // Assure-toi que ces variables globales sont définies dans ton environnement (par exemple, dans le simulateur Canvas)
// // const firebaseConfig = JSON.parse(typeof __firebase_config !== 'undefined' ? __firebase_config : '{}');
// // const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : null;
// // const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id'; // Non utilisé directement ici mais utile pour Firestore

// // Initialise Firebase si ce n'est pas déjà fait au niveau global (par exemple, dans services/firebase.ts)
// // const app = initializeApp(firebaseConfig);
// // const auth = getAuth(app); // Assure-toi que auth est exporté de services/firebase

// const AuthContextProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
//   const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
//   const [authReady, setAuthReady] = useState(false);

//   useEffect(() => {
//     const unsubscribe = onAuthStateChanged(auth, (user) => {
//       setCurrentUser(user);
//       setAuthReady(true);
//     });
//     return () => unsubscribe();
//   }, []);

//   // Les logiques de connexion anonyme/token sont déjà dans UsersManagement
//   // Tu pourrais les déplacer ici si tu voulais centraliser toute la logique d'authentification

//   if (!authReady) {
//     return (
//       <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
//         <ActivityIndicator size="large" color="#0000ff" />
//         <Text style={{ marginTop: 10 }}>Préparation de l'authentification...</Text>
//       </View>
//     );
//   }

//   return (
//     <AuthContext.Provider value={{ user: currentUser }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };

// const App: React.FC = () => {
//   return (
//     <AuthContextProvider>
//       <UsersManagement />
//       <Toast config={toastConfig} />
//     </AuthContextProvider>
//   );
// };

// export default App;