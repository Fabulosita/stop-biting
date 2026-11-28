import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, doc, getDocs, getDoc, setDoc, deleteDoc } from 'firebase/firestore';

// Paste your Firebase web app config here (Project settings > General > Your apps).
// These values are safe to commit: access is controlled by firestore.rules.
const config = {
  apiKey: "AIzaSyBvMtsn24fOdqJtYKOq2JfypdOggy_b6AE",
  authDomain: "stop-biting.firebaseapp.com",
  projectId: "stop-biting",
  storageBucket: "stop-biting.firebasestorage.app",
  messagingSenderId: "1018943199324",
  appId: "1:1018943199324:web:5cfeb0dd382448fa05ae99",
  measurementId: "G-GK5FZQGNXZ"
};

// to be removed 
export const enabled = !config.apiKey.startsWith('YOUR_');
const app = enabled ? initializeApp(config) : null;
export const auth = enabled ? getAuth(app) : null;
export const db = enabled ? getFirestore(app) : null;

export const signIn = () => signInWithPopup(auth, new GoogleAuthProvider());
export const logOut = () => signOut(auth);
export const photosCol = (uid) => collection(db, 'users', uid, 'photos');
export const photoDoc = (uid, id) => doc(db, 'users', uid, 'photos', id);
export const stateDoc = (uid) => doc(db, 'users', uid, 'meta', 'state');
export { onAuthStateChanged, getDocs, getDoc, setDoc, deleteDoc };
