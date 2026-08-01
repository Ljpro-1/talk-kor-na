// ===============================
// IMPORT FIREBASE
// ===============================
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";

import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

import {
    getDatabase,
    ref,
    set
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js";

// ===============================
// CONFIGURATION FIREBASE
// ===============================
const firebaseConfig = {
    apiKey: "AIzaSyA4uKcTk_6q4pY74oHkAN0JrbbhuhLHdGs",
    authDomain: "meet-in-46d33.firebaseapp.com",
    databaseURL: "https://meet-in-46d33-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "meet-in-46d33",
    storageBucket: "meet-in-46d33.firebasestorage.app",
    messagingSenderId: "660481042237",
    appId: "1:660481042237:web:d47bc9044398ebb8d48754"
};

// ===============================
// INITIALISATION
// ===============================
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const database = getDatabase(app);

// ===============================
// INSCRIPTION
// ===============================
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    
    registerForm.addEventListener("submit", async (e) => {
        
        e.preventDefault();
        
        const nom = document.getElementById("regName").value.trim();
        const surnom = document.getElementById("regNickname").value.trim() || "Anonyme";
        const email = document.getElementById("regEmail").value.trim();
        const password = document.getElementById("regPassword").value;
        
        try {
            
            const userCredential = await createUserWithEmailAndPassword(
                auth,
                email,
                password
            );
            
            const user = userCredential.user;
            
            await set(ref(database, "users/" + user.uid), {
                
                nom_complet: nom,
                surnom: surnom,
                email: email,
                role: "membre",
                date_inscription: new Date().toISOString()
                
            });
            
            alert("Compte créé avec succès.");
            
            window.location.href = "page2.html";
            
        } catch (error) {
            
            console.error(error);
            
            alert(localiserMessageErreur(error.code));
            
        }
        
    });
    
}

// ===============================
// CONNEXION
// ===============================
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    
    loginForm.addEventListener("submit", async (e) => {
        
        e.preventDefault();
        
        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;
        
        try {
            
            await signInWithEmailAndPassword(
                auth,
                email,
                password
            );
            
            window.location.href = "page2.html";
            
        } catch (error) {
            
            console.error(error);
            
            alert(localiserMessageErreur(error.code));
            
        }
        
    });
    
}

// ===============================
// MOT DE PASSE OUBLIÉ
// ===============================
const forgotForm = document.getElementById("forgotForm");

if (forgotForm) {
    
    forgotForm.addEventListener("submit", async (e) => {
        
        e.preventDefault();
        
        const email = document.getElementById("forgotEmail").value.trim();
        
        try {
            
            await sendPasswordResetEmail(auth, email);
            
            alert("Un email de réinitialisation a été envoyé.");
            
            const modal = document.getElementById("forgotModal");
            
            if (modal) {
                modal.classList.add("hidden");
            }
            
        } catch (error) {
            
            console.error(error);
            
            alert(localiserMessageErreur(error.code));
            
        }
        
    });
    
}

// ===============================
// TRADUCTION DES ERREURS FIREBASE
// ===============================
function localiserMessageErreur(code) {
    
    switch (code) {
        
        case "auth/email-already-in-use":
            return "Cette adresse email est déjà utilisée.";
            
        case "auth/weak-password":
            return "Le mot de passe doit contenir au moins 6 caractères.";
            
        case "auth/invalid-email":
            return "Adresse email invalide.";
            
        case "auth/user-not-found":
            return "Aucun compte associé à cette adresse.";
            
        case "auth/wrong-password":
            return "Mot de passe incorrect.";
            
        case "auth/invalid-credential":
            return "Email ou mot de passe incorrect.";
            
        case "auth/network-request-failed":
            return "Connexion Internet indisponible.";
            
        case "auth/too-many-requests":
            return "Trop de tentatives. Réessayez plus tard.";
            
        default:
            return "Une erreur est survenue (" + code + ").";
            
    }
    
}
