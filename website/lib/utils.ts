import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** URL-safe anchor for a category or section name, shared by /topics and topic sidebars. */
export function anchorFor(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export const REPO_URL = "https://github.com/raintree-technology/hig-doctor";
export const INSTALL_COMMAND = "npx skills add raintree-technology/hig-doctor";
export const AUDIT_COMMAND = "npx hig-doctor .";
export const SITE_URL = "https://apple.raintree.technology";
