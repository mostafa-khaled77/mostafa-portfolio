
import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline/promises";

const rl = createInterface({ input: process.stdin, output: process.stdout });
const pw = await rl.question("New admin password: ");
rl.close();
if (pw.length < 12) {
  console.error("Pick at least 12 characters.");
  process.exit(1);
}
const salt = randomBytes(16);
const hash = scryptSync(pw, salt, 32);
console.log(`\nPut this line in .env.local (and you can delete ADMIN_PASSWORD):\n\nADMIN_PASSWORD_HASH=scrypt:${salt.toString("hex")}:${hash.toString("hex")}\n`);
