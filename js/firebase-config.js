// ==========================================
// NASTAVENÍ FIREBASE PROJEKTU "vodrlands"
// Tyto údaje jsou veřejné – Firebase je počítá s tím, že budou vidět
// ve webové stránce. Data chrání bezpečnostní pravidla (soubor firestore.rules).
// ==========================================

export const firebaseConfig = {
    apiKey: "AIzaSyCrQmgUibCe1-E0ERVa73L8kVmIzPop90w",
    authDomain: "vodrlands.firebaseapp.com",
    projectId: "vodrlands",
    storageBucket: "vodrlands.firebasestorage.app",
    messagingSenderId: "945050367835",
    appId: "1:945050367835:web:e6465bc5da725155058c7e",
    measurementId: "G-T18QFZGSHJ"
};

// E-mail hlavního admina. Když se tento uživatel přihlásí (s ověřeným e-mailem),
// automaticky dostane práva admina. Stejný e-mail musí být i ve firestore.rules.
export const HLAVNI_ADMIN_EMAIL = "motycka.cenek@gmail.com";
