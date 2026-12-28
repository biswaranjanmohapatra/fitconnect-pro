import type { AppRole } from "@/lib/auth";
import green from "@/assets/plates/plate-10.webp";
import yellow from "@/assets/plates/plate-15.webp";
import red from "@/assets/plates/plate-25.webp";

export const ROLE_PLATE: Record<AppRole, { src: string; tone: string }> = {
  user: { src: green, tone: "tone-green" },
  trainer: { src: yellow, tone: "tone-yellow" },
  admin: { src: red, tone: "tone-red" },
};
