import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  initializeAuth,
  browserLocalPersistence,
  browserPopupRedirectResolver,
  Auth,
} from 'firebase/auth';
import { getFirestore, Firestore, setLogLevel } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';

if (typeof window !== 'undefined') {
  try {
    setLogLevel('silent');
  } catch {
    // Ignore log level errors
  }
}

/**
 * Firebase Web SDK configuration.
 * All values are read from environment variables (defined in .env).
 * NEXT_PUBLIC_ prefix makes them available in the browser — this is intentional
 * and correct for Firebase Web SDK (these are not secret server keys).
 */
const firebaseConfig = {
  apiKey:            process.env.NEXT_PUBLIC_FIREBASE_API_KEY            ?? '',
  authDomain:        process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN        ?? '',
  projectId:         process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID         ?? '',
  storageBucket:     process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET     ?? '',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId:             process.env.NEXT_PUBLIC_FIREBASE_APP_ID              ?? '',
};

const databaseId =
  process.env.NEXT_PUBLIC_FIREBASE_DATABASE_ID ?? '(default)';

let app: FirebaseApp | undefined;
let auth: Auth | any;
let db: Firestore | any;
let storage: FirebaseStorage | any;

/**
 * La sesión se guarda en localStorage desde el arranque. Con IndexedDB (lo que hace `getAuth`),
 * ocultar la pestaña mientras Auth carga lanzaba "Database is closing/hidden" y la pantalla
 * se quedaba verificando hasta recargar.
 */
function createAuth(firebaseApp: FirebaseApp): Auth {
  if (typeof window === 'undefined') return getAuth(firebaseApp);
  try {
    return initializeAuth(firebaseApp, {
      persistence: browserLocalPersistence,
      popupRedirectResolver: browserPopupRedirectResolver,
    });
  } catch {
    return getAuth(firebaseApp); // ya estaba inicializado
  }
}

let _auth: Auth | null = null;
function getLazyAuth(): Auth {
  if (!_auth) {
    if (!app) {
      app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    }
    _auth = createAuth(app);
  }
  return _auth;
}

auth = new Proxy({} as Auth, {
  get(target, prop) {
    if (prop === 'then' || prop === 'toJSON' || typeof prop === 'symbol') {
      return undefined;
    }
    // Prevent initializing Firebase Auth iframe on public pages unless an actual auth operation is triggered
    if (typeof window !== 'undefined') {
      const p = window.location.pathname;
      const isInternal = p.includes('/admin') || p.includes('/cpanel') || p.includes('/affiliates') || p.includes('/operator') || p.includes('/auth');
      if (!isInternal && (prop === 'currentUser' || prop === 'name' || prop === 'config')) {
        return null;
      }
    }
    const realAuth = getLazyAuth();
    const val = (realAuth as any)[prop];
    if (typeof val === 'function') {
      return val.bind(realAuth);
    }
    return val;
  },
  set(target, prop, val) {
    const realAuth = getLazyAuth();
    (realAuth as any)[prop] = val;
    return true;
  }
});

try {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  if (firebaseConfig.apiKey) {
    db = getFirestore(app, databaseId);
    storage = getStorage(app);
  } else {
    console.warn('Firebase API Key is missing. Firebase services will not be initialized.');
  }
} catch (error) {
  console.error('Error initializing Firebase:', error);
}

export { app, auth, db, storage, firebaseConfig };
