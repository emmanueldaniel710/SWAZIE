import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged,
  type User as FirebaseUser
} from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot, collection, getDocs, query, orderBy } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  location: string;
  phone?: string;
  role: 'user' | 'admin';
  createdAt: string;
}

const USERS_COLLECTION = 'users';

export async function loginWithGoogle() {
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  const user = result.user;
  
  // Create profile if not exists
  const docRef = doc(db, USERS_COLLECTION, user.uid);
  const docSnap = await getDoc(docRef);
  
  if (!docSnap.exists()) {
    const profile: UserProfile = {
      uid: user.uid,
      displayName: user.displayName || 'Guest',
      email: user.email || '',
      location: '',
      phone: '',
      role: user.email === 'emmanueldanielprince837@gmail.com' ? 'admin' : 'user',
      createdAt: new Date().toISOString()
    };
    await setDoc(docRef, profile);
    return profile;
  }
  
  return docSnap.data() as UserProfile;
}

export async function updateProfile(uid: string, data: Partial<UserProfile>) {
  const docRef = doc(db, USERS_COLLECTION, uid);
  await setDoc(docRef, data, { merge: true });
}

export function subscribeToProfile(uid: string, callback: (profile: UserProfile | null) => void) {
  return onSnapshot(doc(db, USERS_COLLECTION, uid), (doc) => {
    if (doc.exists()) {
      callback(doc.data() as UserProfile);
    } else {
      callback(null);
    }
  });
}

export function subscribeToAllUsers(callback: (users: UserProfile[]) => void) {
  const q = query(collection(db, USERS_COLLECTION), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(doc => doc.data() as UserProfile));
  });
}

export async function logout() {
  await signOut(auth);
}
