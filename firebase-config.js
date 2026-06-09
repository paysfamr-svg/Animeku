// ===== FIREBASE CONFIG - ANIMEKU =====
// Config untuk project: animeku11
// Database URL: https://animeku11-default-rtdb.firebaseio.com

const firebaseConfig = {
    apiKey: "AIzaSyDVfooT2spbhJYYsiDtt_WNWEgLxQt1YWc",
    authDomain: "animeku11.firebaseapp.com",
    databaseURL: "https://animeku11-default-rtdb.firebaseio.com",
    projectId: "animeku11",
    storageBucket: "animeku11.firebasestorage.app",
    messagingSenderId: "807935655828",
    appId: "1:807935655828:web:c07e76d67af0468cae1981",
    measurementId: "G-6VD7JN1CE7"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// References
const auth = firebase.auth();
const db = firebase.database();
const storage = firebase.storage();

console.log("✅ Firebase Animeku11 initialized!");
