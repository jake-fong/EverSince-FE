import { Magic } from "magic-sdk";

const createMagic = (key?: string) => {
  if (typeof window !== "undefined" && key) {
    // Added a check to ensure key is not undefined/empty
    return new Magic(key);
  }
  if (typeof window !== "undefined" && !key) {
    console.error(
      "Magic SDK: Publishable API Key is missing or undefined. Check your .env.local and ensure NEXT_PUBLIC_MAGIC_PUBLISHABLE_KEY is set correctly and the server was restarted."
    );
  }
  return null;
};

// CORRECTED LINE: Use the environment variable NAME
export const magic = createMagic(process.env.NEXT_PUBLIC_MAGIC_PUBLISHABLE_KEY);
