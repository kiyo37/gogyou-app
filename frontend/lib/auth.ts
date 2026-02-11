const TOKEN_KEY = "gogyou_token";

export function loginUrl() {
  const domain = process.env.NEXT_PUBLIC_COGNITO_DOMAIN;
  const clientId = process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID;
  const redirect = process.env.NEXT_PUBLIC_COGNITO_REDIRECT;
  if (!domain || !clientId || !redirect) return "#";

  return `${domain}/login?client_id=${clientId}&response_type=token&redirect_uri=${encodeURIComponent(redirect)}`;
}

export function storeTokenFromHash() {
  const hash = window.location.hash.replace("#", "");
  const params = new URLSearchParams(hash);
  const token = params.get("access_token");
  if (token) localStorage.setItem(TOKEN_KEY, token);
}

export function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function logout() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
}