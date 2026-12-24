import { db } from './firebase';
import { doc, setDoc } from 'firebase/firestore';
import { mockTours, mockDestinations } from '@/data/mock';
import { defaultSettings } from '@/data/defaultSettings';

export async function seedAllDataToFirestore(): Promise<void> {
  try {
    // 1. Seed settings
    const settingsRef = doc(db, 'settings', 'general');
    await setDoc(settingsRef, defaultSettings, { merge: true });
    console.log('Seeded settings.');

    // Delete any legacy peru destination or obsolete tour IDs if exists in Firestore
    try {
      const { deleteDoc } = await import('firebase/firestore');
      await deleteDoc(doc(db, 'destinations', 'peru'));
      await deleteDoc(doc(db, 'destinations', 'peru-místico'));
      await deleteDoc(doc(db, 'tours', 'galapagos-4days'));
      await deleteDoc(doc(db, 'tours', 'galapagos-5days'));
    } catch { }

    // 2. Seed destinations
    for (const dest of mockDestinations) {
      const destRef = doc(db, 'destinations', dest.id);
      await setDoc(destRef, dest, { merge: true });
    }
    console.log('Seeded destinations.');

    // 3. Seed tours (Purge legacy tours and seed 9 official 2026 tours)
    const toursToSeed = mockTours;
    for (const tour of toursToSeed) {
      const tourRef = doc(db, 'tours', tour.id);
      await setDoc(tourRef, tour, { merge: false });
    }
    console.log(`Seeded ${toursToSeed.length} official 2026 tours.`);

    // 4. Reseñas: no se siembran reseñas de ejemplo (mockReviews eliminado del seed).
  } catch (error) {
    console.error('Failed to seed all data to Firestore:', error);
    throw error;
  }
}
