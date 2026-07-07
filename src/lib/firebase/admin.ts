/**
 * Firebase Admin SDK — server-only
 *
 * This file is a placeholder for Phase 3 when we wire server-side auth,
 * Firestore security rules enforcement, and order management.
 *
 * Will be initialized with:
 * - FIREBASE_ADMIN_PROJECT_ID
 * - FIREBASE_ADMIN_CLIENT_EMAIL
 * - FIREBASE_ADMIN_PRIVATE_KEY
 */

import "server-only";

// Phase 3: uncomment and wire when firebase-admin is installed
//
// import { initializeApp, getApps, cert } from "firebase-admin/app";
// import { getAuth } from "firebase-admin/auth";
// import { getFirestore } from "firebase-admin/firestore";
//
// const app =
//   getApps().length > 0
//     ? getApps()[0]
//     : initializeApp({
//         credential: cert({
//           projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
//           clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
//           privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n"),
//         }),
//       });
//
// export const adminAuth = getAuth(app);
// export const adminDb = getFirestore(app);

export {};
