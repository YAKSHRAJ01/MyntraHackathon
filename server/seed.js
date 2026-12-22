import { db } from './firebase.js';

const PRODUCTS = [
  { id: 1, name: 'Sunday Soft Knit', category: 'Casual', occasion: 'Everyday', price: 1890, color: 'Oatmeal', label: 'Bestseller', rating: 4.4, reviews: 128, photo: 'photo-1434389677669-e08b4cac3105', fit: 'Easy regular fit' },
  { id: 2, name: 'The Everyday Shirt', category: 'Casual', occasion: 'Work', price: 2290, color: 'Sky blue', label: 'Easy layers', rating: 4.2, reviews: 84, photo: 'photo-1598033129183-c4f50c736f10', fit: 'Relaxed through the body' },
  { id: 3, name: 'Modern Straight Jeans', category: 'Casual', occasion: 'Weekend', price: 2590, color: 'Indigo', label: 'Wardrobe staple', rating: 4.5, reviews: 206, photo: 'photo-1542272604-787c3835535d', fit: 'Mid-rise straight leg' },
  { id: 4, name: 'Daydream Kurta', category: 'Ethnic', occasion: 'Everyday', price: 2790, color: 'Rose', label: 'Made to move', rating: 4.3, reviews: 97, photo: 'photo-1583391733956-6c78276477e1', fit: 'Comfort regular fit' },
  { id: 5, name: 'Garden Party Set', category: 'Ethnic', occasion: 'Celebration', price: 4290, color: 'Sage', label: 'Just arrived', rating: 4.6, reviews: 61, photo: 'photo-1595777457583-95e059d581b8', fit: 'Flowy occasion fit' },
  { id: 6, name: 'After Hours Slip', category: 'Party', occasion: 'Celebration', price: 3890, color: 'Burgundy', label: 'A little special', rating: 4.1, reviews: 142, photo: 'photo-1539008835657-9e8e9680c956', fit: 'Slim, draped silhouette' },
  { id: 7, name: 'Cloudline Tee', category: 'Casual', occasion: 'Weekend', price: 990, color: 'Cream', label: 'Soft staple', rating: 4.4, reviews: 318, photo: 'photo-1521572163474-6864f9cf17ab', fit: 'Everyday regular fit' },
  { id: 8, name: 'Easy Wide-Leg Trousers', category: 'Casual', occasion: 'Work', price: 2490, color: 'Sand', label: 'Comfort first', rating: 4.3, reviews: 73, photo: 'photo-1506629905607-d9c297d8e8ae', fit: 'Relaxed wide leg' },
  { id: 9, name: 'Golden Hour Earrings', category: 'Party', occasion: 'Celebration', price: 1290, color: 'Gold', label: 'Finishing touch', rating: 4.5, reviews: 55, photo: 'photo-1535632066927-ab7c9ab60908', fit: 'Lightweight feel' },
];

for (const p of PRODUCTS) await db.collection('products').doc(String(p.id)).set(p);
console.log(`Added ${PRODUCTS.length} products`);
