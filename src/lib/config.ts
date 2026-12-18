export const ROOT_ADMIN_EMAIL = (process.env.ROOT_ADMIN_EMAIL || "phanhnguyen342@gmail.com").toLowerCase().trim();
export const SITE_NAME = "hi english!";
export const googleEnabled = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);
export const isRoot = (email?: string | null) => !!email && email.toLowerCase() === ROOT_ADMIN_EMAIL;
