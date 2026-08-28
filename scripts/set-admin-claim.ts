/**
 * Maison Privée - Admin Custom Claim Assignment Script
 *
 * This script runs server-side (Node.js) using the Firebase Admin SDK to assign
 * { admin: true } custom claims to an administrator account.
 *
 * Usage:
 *   npx tsx scripts/set-admin-claim.ts <user-email-or-uid>
 * Example:
 *   npx tsx scripts/set-admin-claim.ts proquanle@gmail.com
 */

import { initializeApp, getApps, cert, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import * as fs from 'fs';
import * as path from 'path';

// Initialize Firebase Admin
let app;
if (getApps().length === 0) {
  const serviceAccountPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || path.resolve('./serviceAccountKey.json');
  
  if (fs.existsSync(serviceAccountPath)) {
    const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));
    app = initializeApp({
      credential: cert(serviceAccount),
      projectId: 'gen-lang-client-0879431266',
    });
  } else {
    // Falls back to Google Application Default Credentials or environment projectId
    app = initializeApp({
      credential: applicationDefault(),
      projectId: 'gen-lang-client-0879431266',
    });
  }
} else {
  app = getApps()[0];
}

const auth = getAuth(app);

async function setAdminClaim(identifier: string) {
  if (!identifier) {
    console.error('Error: Please provide a user email or UID.');
    console.log('Usage: npx tsx scripts/set-admin-claim.ts <user-email-or-uid>');
    process.exit(1);
  }

  try {
    let user;
    if (identifier.includes('@')) {
      console.log(`Looking up user by email: ${identifier}...`);
      user = await auth.getUserByEmail(identifier.trim());
    } else {
      console.log(`Looking up user by UID: ${identifier}...`);
      user = await auth.getUser(identifier.trim());
    }

    console.log(`Found user: ${user.email} (UID: ${user.uid})`);
    console.log(`Current Custom Claims:`, user.customClaims || 'None');

    // Set custom user claims { admin: true }
    await auth.setCustomUserClaims(user.uid, {
      ...user.customClaims,
      admin: true,
    });

    console.log(`SUCCESS: Custom claim { admin: true } has been set for ${user.email}.`);
    console.log(`The user will now have full admin access to Firestore and the CRM dashboard.`);
    console.log(`Note: The user should refresh their token in the browser or re-login.`);
  } catch (error: any) {
    console.error('Failed to set admin custom claim:', error.message);
    if (error.code === 'auth/user-not-found') {
      console.error(`Please make sure the user "${identifier}" has already been created in Firebase Authentication first.`);
    }
    process.exit(1);
  }
}

const targetUser = process.argv[2] || 'proquanle@gmail.com';
setAdminClaim(targetUser);
