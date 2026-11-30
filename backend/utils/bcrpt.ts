import bcrypt from "bcrypt";
import { createHash } from "node:crypto";


export const passwordHasher = ( myPlaintextPassword: string, ): Promise<string> => {
  return bcrypt.hash(myPlaintextPassword, 10);
};

export const verifyPassword = async (password: string, hashedPassword: string) => {
  return bcrypt.compare(password, hashedPassword);
};


export const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");

// export const hashToken  = (plain: string) => bcrypt.hash(plain, 10);

// const DUMMY_HASH = bcrypt.hashSync("dummy-password", SALT_ROUNDS);
// export const verifyPassword = (plain: string, hash: string | undefined) =>
//  bcrypt.compare(plain, hash ?? DUMMY_HASH).then((ok) => ok && hash !== undefined);