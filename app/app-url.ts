const configuredApplicationUrl =
  process.env.NEXT_PUBLIC_SUNUSHOP_APP_URL?.trim().replace(/\/+$/, "");

export const applicationUrl =
  configuredApplicationUrl || "http://localhost:3001";

export function appHref(path: `/${string}`) {
  return `${applicationUrl}${path}`;
}
