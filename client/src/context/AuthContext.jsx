import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import api, { setUnauthorizedHandler } from "../api/axios";

const AuthContext = createContext(null);

const TOKEN_KEY = "token";

// Helper: read the "exp" timestamp (in ms) from a JWT payload.
// NOTE: This does NOT verify the token — only the backend verifies the signature.
// We use this on the frontend purely to auto-logout when the 1-hour timer ends.
const getTokenExpiryMs = (token) => {
  try {
    const payloadBase64Url = token.split(".")[1];
    if (!payloadBase64Url) return null;

    // Convert Base64URL format to standard Base64 before calling atob()
    const base64 = payloadBase64Url.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "="
    );
    const payload = JSON.parse(atob(padded));

    return payload.exp ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [tokenExpiresAt, setTokenExpiresAt] = useState(null);
  const [loading, setLoading] = useState(true); // True while checking stored token on page load
  const [sessionMessage, setSessionMessage] = useState("");

  // Holds the setTimeout ID for automatic 1-hour token expiration
  const expiryTimerRef = useRef(null);

  const clearExpiryTimer = useCallback(() => {
    if (expiryTimerRef.current) {
      clearTimeout(expiryTimerRef.current);
      expiryTimerRef.current = null;
    }
  }, []);

  // Remove token and reset user state (optional message is shown on Login page)
  const logout = useCallback(
    (message = "") => {
      clearExpiryTimer();
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
      setUser(null);
      setTokenExpiresAt(null);
      setSessionMessage(message);
    },
    [clearExpiryTimer]
  );

  // Schedule an automatic logout at the exact moment the JWT expires
  const scheduleExpiryLogout = useCallback(
    (jwtToken) => {
      clearExpiryTimer();
      const expiryMs = getTokenExpiryMs(jwtToken);

      if (!expiryMs) {
        setTokenExpiresAt(null);
        return;
      }

      const remainingMs = expiryMs - Date.now();
      if (remainingMs <= 0) {
        logout("Your session has expired after 1 hour. Please log in again.");
        return;
      }

      setTokenExpiresAt(expiryMs);

      expiryTimerRef.current = setTimeout(() => {
        logout("Your session has expired after 1 hour. Please log in again.");
      }, remainingMs);
    },
    [clearExpiryTimer, logout]
  );

  // Register the 401 handler with Axios so expired tokens trigger logout automatically
  useEffect(() => {
    setUnauthorizedHandler((message) => {
      logout(message);
    });

    return () => {
      setUnauthorizedHandler(null);
    };
  }, [logout]);

  // On first load (or browser refresh), validate any stored token with GET /api/auth/me
  useEffect(() => {
    const verifyStoredToken = async () => {
      const storedToken = localStorage.getItem(TOKEN_KEY);

      if (!storedToken) {
        setLoading(false);
        return;
      }

      // Quick local expiry check before calling the server
      const expiryMs = getTokenExpiryMs(storedToken);
      if (expiryMs && expiryMs <= Date.now()) {
        logout("Your session has expired after 1 hour. Please log in again.");
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/api/auth/me");
        setUser(response.data.user);
        setToken(storedToken);
        scheduleExpiryLogout(storedToken);
      } catch {
        // Interceptor already logs out on 401; this also handles network errors cleanly
        clearExpiryTimer();
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
        setUser(null);
        setTokenExpiresAt(null);
      } finally {
        setLoading(false);
      }
    };

    verifyStoredToken();

    return () => clearExpiryTimer();
    // Run only once on app mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Register a new user (always receives role: "user" from the backend)
  const register = async ({ name, email, password }) => {
    const response = await api.post("/api/auth/register", {
      name,
      email,
      password,
    });
    return response.data;
  };

  // Log in, save JWT in localStorage, update user state, and start expiry timer
  const login = async ({ email, password }) => {
    const response = await api.post("/api/auth/login", { email, password });
    const { token: receivedToken, user: receivedUser } = response.data;

    localStorage.setItem(TOKEN_KEY, receivedToken);
    setToken(receivedToken);
    setUser(receivedUser);
    setSessionMessage("");
    scheduleExpiryLogout(receivedToken);

    return receivedUser;
  };

  const clearSessionMessage = useCallback(() => {
    setSessionMessage("");
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        tokenExpiresAt,
        loading,
        sessionMessage,
        clearSessionMessage,
        register,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook so any component can easily access auth state
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
};
