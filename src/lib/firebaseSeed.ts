import { doc, writeBatch, collection } from "firebase/firestore";
import { db, isFirebaseConfigured } from "./firebase";
import { SEED_VENDORS } from "../data/vendors";

export const seedFirestore = async (): Promise<{ success: boolean; count: number; error?: string }> => {
  if (!isFirebaseConfigured || !db) {
    return { 
      success: false, 
      count: 0, 
      error: "Firebase is not configured yet. Add your environment variables in .env.local to enable cloud seeding." 
    };
  }

  try {
    const batch = writeBatch(db);
    const vendorsCol = collection(db, "vendors");

    SEED_VENDORS.forEach((vendor) => {
      const docRef = doc(vendorsCol, vendor.id);
      batch.set(docRef, {
        ...vendor,
        updatedAt: new Date().toISOString()
      });
    });

    await batch.commit();
    console.log(`Successfully seeded ${SEED_VENDORS.length} vendors in Firestore.`);
    return { success: true, count: SEED_VENDORS.length };
  } catch (error: any) {
    console.error("Firestore seeding failed:", error);
    return { success: false, count: 0, error: error.message || "Unknown Firestore error" };
  }
};
