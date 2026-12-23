export const getToken = async (): Promise<string | null> => {
  try {
    const res = await fetch("/api/auth/token", {
      credentials: "include",
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.token || null;
  } catch {
    return null;
  }
};

export const apiFetch = async (path: string, options: RequestInit = {}) => {
  const token = await getToken();
  return fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });
};
