import placeholder from "../assets/placeholder.svg";

export function resolveImageSrc(imageUrlOrPath) {
  const api = import.meta.env.VITE_API_URL || "http://localhost:5000";
  if (!imageUrlOrPath) return placeholder;
  if (String(imageUrlOrPath).startsWith("/uploads/")) return `${api}${imageUrlOrPath}`;
  return imageUrlOrPath;
}

export { placeholder };

