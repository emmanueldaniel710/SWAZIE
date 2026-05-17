import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface PaymentSettings {
  bankName: string;
  accountName: string;
  accountNumber: string;
  qrCodeUrl?: string;
}

const SETTINGS_COLLECTION = 'settings';
const PAYMENT_SETTINGS_ID = 'payment';

export async function getPaymentSettings(): Promise<PaymentSettings | null> {
  const snapshot = await getDoc(doc(db, SETTINGS_COLLECTION, PAYMENT_SETTINGS_ID));
  if (!snapshot.exists()) return null;
  return snapshot.data() as PaymentSettings;
}

export async function updatePaymentSettings(settings: PaymentSettings) {
  await setDoc(doc(db, SETTINGS_COLLECTION, PAYMENT_SETTINGS_ID), settings);
}
