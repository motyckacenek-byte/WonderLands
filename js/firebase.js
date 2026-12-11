// ==========================================
// PŘIPOJENÍ K FIREBASE
// Všechny ostatní soubory si odsud berou "auth" (přihlašování) a "db" (databáze).
// ==========================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
auth.languageCode = "cs"; // e-maily od Firebase (ověření, reset hesla) budou česky
export const db = getFirestore(app);

// Aby ostatní soubory nemusely opisovat dlouhé adresy, posíláme funkce dál
export {
    onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
    signOut, sendPasswordResetEmail, sendEmailVerification, updateProfile,
    GoogleAuthProvider, signInWithPopup, updatePassword, reauthenticateWithCredential, EmailAuthProvider
} from "https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js";

export {
    doc, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc, collection,
    query, where, orderBy, limit, serverTimestamp, runTransaction, writeBatch,
    Timestamp, increment, arrayUnion, arrayRemove, deleteField
} from "https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js";
