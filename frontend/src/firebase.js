import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyAQn_goP-NJhXhw_Lits7JkdINVUOk8bZA",
  authDomain: "undergraduation-crm-1e303.firebaseapp.com",
  projectId: "undergraduation-crm-1e303",
  storageBucket: "undergraduation-crm-1e303.firebasestorage.app",
  messagingSenderId: "730998951600",
  appId: "1:730998951600:web:fb1df34acca6b00767f575"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export default app;