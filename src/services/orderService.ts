import { collection, doc, setDoc, query, where, orderBy, onSnapshot, updateDoc, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  emoji: string;
  imageUrl?: string;
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  items: OrderItem[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  location: string;
  phone: string;
  createdAt: any;
}

const ORDERS_COLLECTION = 'orders';

export async function createOrder(order: Omit<Order, 'id' | 'createdAt'>) {
  const orderId = `order_${Date.now()}`;
  const newOrder = {
    ...order,
    id: orderId,
    createdAt: new Date().toISOString(), // Use simple ISO string for now or serverTimestamp
  };
  await setDoc(doc(db, ORDERS_COLLECTION, orderId), newOrder);
  return orderId;
}

export function subscribeToUserOrders(userId: string, callback: (orders: Order[]) => void) {
  const q = query(
    collection(db, ORDERS_COLLECTION),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(doc => doc.data() as Order));
  });
}

export function subscribeToAllOrders(callback: (orders: Order[]) => void) {
  const q = query(collection(db, ORDERS_COLLECTION), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(doc => doc.data() as Order));
  });
}

export async function updateOrderStatus(orderId: string, status: Order['status']) {
  await updateDoc(doc(db, ORDERS_COLLECTION, orderId), { status });
}
