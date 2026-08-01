import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { 
  getFirestore,
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  setDoc,
  getDoc,
  query,
  orderBy
} from 'firebase/firestore';
import { MenuItem } from './types';

// Configuration from firebase-applet-config.json
const firebaseConfig = {
  apiKey: "AIzaSyBYWKe6lcFRJdRC4Db1nK67fQUGuqhO9YA",
  authDomain: "gen-lang-client-0311079889.firebaseapp.com",
  projectId: "gen-lang-client-0311079889",
  storageBucket: "gen-lang-client-0311079889.firebasestorage.app",
  messagingSenderId: "920795242",
  appId: "1:920795242:web:0b7c264446900509e47213",
  firestoreDatabaseId: "ai-studio-f3eacf7a-aefb-4449-a14e-f97ba6d57a65"
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth
export const auth = getAuth(app);

// Initialize Firestore with the custom database ID
export const db = firebaseConfig.firestoreDatabaseId 
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

// Collection name
const MEALS_COLLECTION = 'meals';

/**
 * Fetches all meals from Firestore
 */
export async function getMeals(): Promise<MenuItem[]> {
  try {
    const mealsCol = collection(db, MEALS_COLLECTION);
    const mealsSnapshot = await getDocs(mealsCol);
    const mealsList: MenuItem[] = [];
    
    mealsSnapshot.forEach((doc) => {
      const data = doc.data();
      mealsList.push({
        id: doc.id, // Use Firestore document ID as the unique identifier
        name: data.name || '',
        category: data.category || '',
        price: Number(data.price) || 0,
        img: data.img || '',
        description: data.description || '',
        rating: Number(data.rating) || 5.0,
        duration: data.duration || '١٠-١٥ دقيقة',
        tags: Array.isArray(data.tags) ? data.tags : [],
        ingredients: Array.isArray(data.ingredients) ? data.ingredients : []
      });
    });
    
    return mealsList;
  } catch (error) {
    console.error("Error fetching meals from Firestore:", error);
    throw error;
  }
}

/**
 * Seeds Firestore with default menu items if empty or outdated
 */
export async function seedMeals(defaultMeals: MenuItem[]): Promise<MenuItem[]> {
  try {
    const currentMeals = await getMeals();
    
    // Check if current database contains old or mismatched categories
    const hasPizza = currentMeals.some(m => m.category === 'pizza' || m.name.includes('بيتزا'));
    const isOutdatedCount = currentMeals.length !== defaultMeals.length;
    const needsMigration = hasPizza || isOutdatedCount;

    if (currentMeals.length > 0 && !needsMigration) {
      return currentMeals; // Already has correct meals, no need to seed
    }
    
    // Guard against unauthenticated writes
    if (!auth.currentUser) {
      console.log("Firestore is empty or outdated, but user is not authenticated. Skipping seed and using offline default.");
      return defaultMeals;
    }
    
    console.log("Firestore meals collection is empty or outdated. Seeding/Re-seeding default meals...");
    
    // Delete existing meals if migrating
    if (currentMeals.length > 0 && needsMigration) {
      for (const meal of currentMeals) {
        try {
          await deleteDoc(doc(db, MEALS_COLLECTION, String(meal.id)));
        } catch (err) {
          console.error(`Error deleting meal ${meal.id} during migration:`, err);
        }
      }
    }
    
    const seededMeals: MenuItem[] = [];
    
    for (const meal of defaultMeals) {
      const mealDocRef = doc(db, MEALS_COLLECTION, String(meal.id));
      const mealData = {
        name: meal.name,
        category: meal.category,
        price: Number(meal.price),
        img: meal.img,
        description: meal.description,
        rating: Number(meal.rating) || 5.0,
        duration: meal.duration || '١٠-١٥ دقيقة',
        tags: meal.tags || [],
        ingredients: meal.ingredients || []
      };
      
      await setDoc(mealDocRef, mealData);
      seededMeals.push({
        ...meal,
        id: String(meal.id)
      });
    }
    
    console.log(`Successfully seeded ${seededMeals.length} meals to Firestore.`);
    return seededMeals;
  } catch (error) {
    console.error("Error seeding meals:", error);
    return defaultMeals; // Fallback to default local meals on error
  }
}

/**
 * Adds a new meal to Firestore
 */
export async function addMeal(meal: Omit<MenuItem, 'id'>): Promise<string> {
  try {
    const mealsCol = collection(db, MEALS_COLLECTION);
    const docRef = await addDoc(mealsCol, {
      name: meal.name,
      category: meal.category,
      price: Number(meal.price),
      img: meal.img,
      description: meal.description,
      rating: Number(meal.rating) || 5.0,
      duration: meal.duration || '١٠-١٥ دقيقة',
      tags: meal.tags || [],
      ingredients: meal.ingredients || []
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding meal to Firestore:", error);
    throw error;
  }
}

/**
 * Updates an existing meal in Firestore
 */
export async function updateMeal(id: string, meal: Partial<MenuItem>): Promise<void> {
  try {
    const mealDocRef = doc(db, MEALS_COLLECTION, id);
    const updateData: any = {};
    
    if (meal.name !== undefined) updateData.name = meal.name;
    if (meal.category !== undefined) updateData.category = meal.category;
    if (meal.price !== undefined) updateData.price = Number(meal.price);
    if (meal.img !== undefined) updateData.img = meal.img;
    if (meal.description !== undefined) updateData.description = meal.description;
    if (meal.rating !== undefined) updateData.rating = Number(meal.rating);
    if (meal.duration !== undefined) updateData.duration = meal.duration;
    if (meal.tags !== undefined) updateData.tags = meal.tags;
    if (meal.ingredients !== undefined) updateData.ingredients = meal.ingredients;
    
    await updateDoc(mealDocRef, updateData);
  } catch (error) {
    console.error("Error updating meal in Firestore:", error);
    throw error;
  }
}

/**
 * Deletes a meal from Firestore
 */
export async function deleteMeal(id: string): Promise<void> {
  try {
    const mealDocRef = doc(db, MEALS_COLLECTION, id);
    await deleteDoc(mealDocRef);
  } catch (error) {
    console.error("Error deleting meal from Firestore:", error);
    throw error;
  }
}

export interface AppSettings {
  chefImageUrl: string;
  chefName: string;
  chefTitle: string;
}

/**
 * Fetches application-wide settings (such as dynamic logo URL and chef details)
 */
export async function getSettings(): Promise<AppSettings> {
  return {
    chefImageUrl: '',
    chefName: 'علي ناصر',
    chefTitle: 'الشيف التنفيذي والمؤسس'
  };
}

/**
 * Saves application-wide settings (Disabled - Static now)
 */
export async function updateSettings(settings: AppSettings): Promise<void> {
  console.log("Chef settings are static and cannot be modified.");
}
