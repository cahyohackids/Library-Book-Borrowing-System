import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import { useStore } from '../store/useStore';

interface FirebaseContextType {
  user: FirebaseUser | null;
  loading: boolean;
}

const FirebaseContext = createContext<FirebaseContextType>({ user: null, loading: true });

export const useFirebase = () => useContext(FirebaseContext);

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const { setStoreCurrentUser } = useStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        
        // Check if user exists in Firestore
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);
        
        let localUser;
        if (userDoc.exists()) {
          const data = userDoc.data();
          localUser = { id: data.id || 1, name: data.name, email: data.email, role: data.role };
        } else {
          // Auto create first login as admin for demo purposes if needed, 
          // or create as normal 'anggota'.
          // To keep it simple, we use the user's email domain or just default to admin for a fast demo.
          const newRole = 'admin'; // for demo!
          localUser = { id: 1, name: firebaseUser.displayName || 'Budi', email: firebaseUser.email || '', role: newRole };
          await setDoc(userDocRef, {
            id: localUser.id,
            name: localUser.name,
            email: localUser.email,
            role: localUser.role
          });
        }
        setStoreCurrentUser(localUser as any);
      } else {
        setUser(null);
        setStoreCurrentUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <FirebaseContext.Provider value={{ user, loading }}>
      {children}
    </FirebaseContext.Provider>
  );
}
