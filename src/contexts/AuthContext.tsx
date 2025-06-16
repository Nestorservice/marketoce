import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from '../services/firebase';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  updateProfile 
} from 'firebase/auth';
import { doc, setDoc, updateDoc, getDoc } from 'firebase/firestore';
import Toast from 'react-native-toast-message';

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const register = async (email, password, firstName, lastName) => {
    try {
      console.log('Starting registration...');
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      console.log('User created:', user.uid, user.email);

      await updateProfile(user, {
        displayName: `${firstName} ${lastName}`,
      });
      console.log('Profile updated:', user.displayName);

      if (!auth.currentUser) {
        throw new Error('No authenticated user found.');
      }

      await setDoc(doc(db, 'users', user.uid), {
        firstName,
        lastName,
        email,
        createdAt: new Date().toISOString(),
      });
      console.log('User document created in Firestore');

      return user;
    } catch (error) {
      console.error('Error in register:', error);
      if (error.code === 'auth/network-request-failed') {
        Toast.show({
          type: 'error',
          text1: 'Network error. Please check your internet connection.',
        });
      } else if (error.code === 'permission-denied') {
        Toast.show({
          type: 'error',
          text1: 'Insufficient permissions to write to the database.',
        });
      } else {
        Toast.show({
          type: 'error',
          text1: `Registration error: ${error.message}`,
        });
      }
      throw error;
    }
  };

  const login = async (email, password) => {
    try {
      console.log('Starting login...');
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      console.log('User logged in:', user.uid, user.email);
      return user;
    } catch (error) {
      console.error('Error in login:', error);
      if (error.code === 'auth/wrong-password') {
        Toast.show({
          type: 'error',
          text1: 'Incorrect password.',
        });
      } else if (error.code === 'auth/user-not-found') {
        Toast.show({
          type: 'error',
          text1: 'No user found with this email.',
        });
      } else if (error.code === 'auth/invalid-credential') {
        Toast.show({
          type: 'error',
          text1: 'Invalid credentials.',
        });
      } else if (error.code === 'auth/network-request-failed') {
        Toast.show({
          type: 'error',
          text1: 'Network error. Please check your internet connection.',
        });
      } else {
        Toast.show({
          type: 'error',
          text1: `Login error: ${error.message}`,
        });
      }
      throw error;
    }
  };

  const updateUserProfile = async (updates) => {
    try {
      if (!auth.currentUser) {
        throw new Error('No user is currently logged in.');
      }

      const { displayName, firstName, lastName, email, ...rest } = updates;
      const uid = auth.currentUser.uid;

      if (displayName) {
        await updateProfile(auth.currentUser, { displayName });
        console.log('Firebase Auth profile updated.');
      }

      const userRef = doc(db, 'users', uid);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        const updatedData = {
          ...(firstName && { firstName }),
          ...(lastName && { lastName }),
          ...(email && { email }),
          ...rest,
          updatedAt: new Date().toISOString(),
        };

        await updateDoc(userRef, updatedData);
        console.log('Firestore document updated:', updatedData);
      } else {
        throw new Error('User document not found in Firestore.');
      }

      Toast.show({
        type: 'success',
        text1: 'Profile updated successfully!',
      });
    } catch (error) {
      console.error('Error in updateUserProfile:', error);
      Toast.show({
        type: 'error',
        text1: `Error updating profile: ${error.message}`,
      });
      throw error;
    }
  };

  const logout = async () => {
    try {
      await auth.signOut();
      console.log('User logged out');
      Toast.show({
        type: 'success',
        text1: 'Successfully logged out!',
      });
    } catch (error) {
      console.error('Error in logout:', error);
      Toast.show({
        type: 'error',
        text1: `Logout error: ${error.message}`,
      });
      throw error;
    }
  };

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setCurrentUser(user);
      setLoading(false);
      console.log('Auth state changed:', user ? user.uid : 'No user');
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    register,
    login,
    logout,
    updateUserProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};