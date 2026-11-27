import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc, Timestamp } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY || "YOUR_API_KEY",
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || "YOUR_AUTH_DOMAIN",
  projectId: process.env.FIREBASE_PROJECT_ID || "YOUR_PROJECT_ID",
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET || "YOUR_STORAGE_BUCKET",
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || "YOUR_MESSAGING_SENDER_ID",
  appId: process.env.FIREBASE_APP_ID || "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const email = process.env.ADMIN_EMAIL || "admin@example.com";
const password = process.env.ADMIN_PASSWORD || "";
const name = process.env.ADMIN_NAME || "Administrador";

try {
  console.log(`Intentando registrar: ${email}...`);
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;
  
  await setDoc(doc(db, "usuarios", user.uid), {
    id: user.uid,
    nombre: name,
    correo: email,
    rol: "admin",
    fecha_registro: Timestamp.now(),
    acepto_politicas: true,
    fecha_aceptacion: Timestamp.now()
  });
  
  console.log(`¡Usuario ${email} registrado con éxito con rol admin!`);
} catch (error) {
  if (error.code === 'auth/email-already-in-use') {
    console.log(`El usuario ${email} ya estaba registrado.`);
  } else {
    console.error(`Error al registrar ${email}:`, error);
  }
}

process.exit(0);
