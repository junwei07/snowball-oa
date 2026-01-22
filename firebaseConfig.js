import { initializeApp, getApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";


// NOTE: if your firebase version supports it, use this import:
// import { initializeAuth, getReactNativePersistence, getAuth } from "firebase/auth/react-native";

// If you *cannot* resolve firebase/auth/react-native, you must upgrade firebase.
// Otherwise RN auth persistence won't work correctly.
import {
  initializeAuth,
  getReactNativePersistence,
  getAuth,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCz0zm3nSj80YN1cNJVPelhEdFQbb3Eu4w",
  authDomain: "snowball-oa.firebaseapp.com",
  projectId: "snowball-oa",
  storageBucket: "snowball-oa.firebasestorage.app",
  messagingSenderId: "762182277356",
  appId: "1:762182277356:web:96f1232df3906895036dc9",
  measurementId: "G-HY2NDRE2M7",
};

export const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});


export const db = getFirestore(app);

