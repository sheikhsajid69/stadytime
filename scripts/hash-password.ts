/**
 * Generate a bcrypt hash for the admin password.
 * Usage: npx tsx scripts/hash-password.ts <password>
 *
 * Copy the output hash into your .env.local as ADMIN_PASSWORD_HASH
 */

import bcrypt from 'bcryptjs';

const password = process.argv[2];

if (!password) {
  console.error('Usage: npx tsx scripts/hash-password.ts <password>');
  process.exit(1);
}

const hash = bcrypt.hashSync(password, 12);
console.log('\n✅ Bcrypt hash generated:\n');
console.log(hash);
console.log('\nAdd this to your .env.local as:');
console.log(`ADMIN_PASSWORD_HASH="${hash}"`);
