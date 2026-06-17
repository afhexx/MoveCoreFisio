import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, setDoc, Timestamp } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBeiGPtLPrRbNYWpUUFPcAF8tYLdykBlY",
  authDomain: "movecorefisio.firebaseapp.com",
  projectId: "movecorefisio",
  storageBucket: "movecorefisio.firebasestorage.app",
  messagingSenderId: "915599975414",
  appId: "1:915599975414:web:b32bc10e2ec9f27a0eddd7"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const email = "mauricio.vaca@ister.edu.ec";
const password = "afhex.";
const name = "Alejandro Vaca";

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
