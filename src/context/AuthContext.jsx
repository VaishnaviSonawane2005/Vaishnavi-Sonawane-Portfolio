import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // If dummy config, bypass actual auth for demo purposes if it fails,
    // but we will stick to Firebase standard approach.
    const isConfigured = Boolean(import.meta.env.VITE_FIREBASE_API_KEY) && import.meta.env.VITE_FIREBASE_API_KEY !== 'dummy';
    if (!isConfigured) {
      setLoading(false);
      return undefined;
    }

    let unsubscribe = () => {};
    try {
      unsubscribe = onAuthStateChanged(auth, (user) => {
        setCurrentUser(user);
        setLoading(false);
      });
    } catch (error) {
      console.warn('Firebase auth initialization failed.', error);
      setLoading(false);
    }

    return unsubscribe;
  }, []);

  const value = {
    currentUser
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
