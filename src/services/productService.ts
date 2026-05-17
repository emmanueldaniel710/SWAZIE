import { collection, doc, getDocs, getDoc, setDoc, updateDoc, deleteDoc, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  description: string;
  emoji: string;
  imageUrl?: string;
  stars: number;
  reviews: number;
  featured: boolean;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: number;
}

const PRODUCTS_COLLECTION = 'products';
const REVIEWS_COLLECTION = 'reviews';

export async function getProductById(id: string): Promise<Product | null> {
  const snapshot = await getDoc(doc(db, PRODUCTS_COLLECTION, id));
  if (!snapshot.exists()) return null;
  return { id: snapshot.id, ...snapshot.data() } as Product;
}

export async function getProducts(): Promise<Product[]> {
  const q = query(collection(db, PRODUCTS_COLLECTION), orderBy('featured', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
}

export function subscribeToProducts(callback: (products: Product[]) => void) {
  const q = query(collection(db, PRODUCTS_COLLECTION), orderBy('featured', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
    callback(products);
  });
}

export async function seedProducts(products: Product[]) {
  for (const p of products) {
    await setDoc(doc(db, PRODUCTS_COLLECTION, p.id), p);
  }
}

export async function addProduct(product: Omit<Product, 'id'>) {
  const id = Math.random().toString(36).substr(2, 9);
  await setDoc(doc(db, PRODUCTS_COLLECTION, id), { ...product, id });
  return id;
}

export async function updateProduct(id: string, updates: Partial<Product>) {
  await updateDoc(doc(db, PRODUCTS_COLLECTION, id), updates);
}

export async function deleteProduct(id: string) {
  await deleteDoc(doc(db, PRODUCTS_COLLECTION, id));
}

export async function getReviews(productId: string): Promise<Review[]> {
  const q = query(
    collection(db, REVIEWS_COLLECTION),
    where('productId', '==', productId),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review));
}

export async function addReview(review: Omit<Review, 'id' | 'createdAt'>) {
  const id = Math.random().toString(36).substr(2, 9);
  const newReview = {
    ...review,
    id,
    createdAt: Date.now()
  };
  await setDoc(doc(db, REVIEWS_COLLECTION, id), newReview);

  // Update product stats (approximate, for real usage we'd use a transaction or cloud function)
  const product = await getProductById(review.productId);
  if (product) {
    const newTotalReviews = (product.reviews || 0) + 1;
    const newStars = ((product.stars * (product.reviews || 0)) + review.rating) / newTotalReviews;
    await updateProduct(review.productId, {
      reviews: newTotalReviews,
      stars: Number(newStars.toFixed(1))
    });
  }
  
  return id;
}
