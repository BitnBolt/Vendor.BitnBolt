import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL;

function legacyToken(): string | null {
  try {
    return localStorage.getItem('vendorToken');
  } catch {
    return null;
  }
}

export function useAuth() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const check = async () => {
      try {
        const headers: HeadersInit = {};
        const token = legacyToken();
        if (token) headers.Authorization = `Bearer ${token}`;

        const response = await fetch(`${BACKEND}/api/vendor/session`, {
          credentials: 'include',
          headers,
        });

        if (cancelled) return;

        if (response.ok) {
          setIsAuthenticated(true);
        } else {
          try {
            localStorage.removeItem('vendorToken');
            sessionStorage.removeItem('vendorToken');
          } catch {
            // ignore
          }
          router.push('/auth/signin');
        }
      } catch {
        if (!cancelled) router.push('/auth/signin');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void check();
    return () => {
      cancelled = true;
    };
  }, [router]);

  const logout = useCallback(async () => {
    try {
      await fetch(`${BACKEND}/api/vendor/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch {
      // ignore
    }
    try {
      localStorage.removeItem('vendorToken');
      sessionStorage.removeItem('vendorToken');
    } catch {
      // ignore storage errors
    }
    setIsAuthenticated(false);
    router.replace('/auth/signin');
  }, [router]);

  const getAuthHeaders = useCallback(() => {
    const token = legacyToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) headers.Authorization = `Bearer ${token}`;
    return headers;
  }, []);

  const makeAuthenticatedRequest = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const headers = new Headers(options.headers || {});
      const token = legacyToken();
      if (token && !headers.has('Authorization')) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }

      const response = await fetch(`${BACKEND}${url}`, {
        ...options,
        credentials: 'include',
        headers,
      });

      if (response.status === 401) {
        try {
          localStorage.removeItem('vendorToken');
        } catch {
          // ignore
        }
        router.push('/auth/signin');
        throw new Error('Authentication expired');
      }

      return response;
    },
    [router]
  );

  return {
    isAuthenticated,
    loading,
    logout,
    getAuthHeaders,
    makeAuthenticatedRequest,
  };
}
