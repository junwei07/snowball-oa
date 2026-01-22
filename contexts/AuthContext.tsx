import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { auth, db } from "../firebaseConfig";
import { useRouter } from "expo-router";

type Profile = {
  firstName: string;
  lastName: string;
} | null;

export type AuthContextValue = {
  user: User | null;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;

  profile: Profile;
  setProfile: React.Dispatch<React.SetStateAction<Profile>>;

  authLoading: boolean;

  signOutUser: () => Promise<void>;
};

const defaultContextValue: AuthContextValue = {
  user: null,
  setUser: () => undefined,

  profile: null,
  setProfile: () => undefined,

  authLoading: true,

  signOutUser: async () => undefined,
};

export const AuthContext = createContext<AuthContextValue>(defaultContextValue);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  return ctx;
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);

  const router = useRouter();

  // Listen for auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser ?? null);
      setAuthLoading(false);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!user?.uid) {
      setProfile(null);
      return;
    }

    const userRef = doc(db, "users", user.uid);

    const userUnsubscribe = onSnapshot(userRef, (docSnap) => {
      if (docSnap.exists()) {
        setProfile(docSnap.data() as Profile);
      } else {
        setProfile(null);
      }
    });

    return () => userUnsubscribe();
  }, [user?.uid]);
  


  const signOutUser = useCallback(async () => {
    await signOut(auth);
    router.replace("/login");
  }, [router]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      setUser,
      profile,
      setProfile,
      authLoading,
      signOutUser,
    }),
    [user, profile, authLoading, signOutUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
