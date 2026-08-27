import axios, { AxiosHeaders } from "axios";
import { authSession } from "./authSession";
import type { ApiClientError } from "@/types/api";

const api = axios.create({
    baseURL: import.meta.env.VITE_Backend_URL,
    // Kept even though we authenticate with a Bearer header: the token-refresh
    // endpoint reads the `refreshToken` COOKIE (AGENTS.md §9.1).
    withCredentials: true,
    headers: {
        "Accept": "application/json",
    }
})

/** Endpoints that must never trigger session teardown on a 401/403. */
const PUBLIC_AUTH_PATHS = ["users/auth/login", "users/auth/register"];

function isPublicAuthRequest(url: string | undefined): boolean {
    if (!url) return false;
    return PUBLIC_AUTH_PATHS.some((path) => url.includes(path));
}

/**
 * Attach the access token.
 *
 * The backend's `verifyJWT` middleware reads ONLY `req.headers.authorization`
 * and has no cookie fallback, so every protected request needs this header.
 * Without it, all protected endpoints return 401 (AGENTS.md §9.1).
 */
api.interceptors.request.use((config) => {
    const token = authSession.getToken();
    if (token) {
        // Axios v1 config headers are an AxiosHeaders instance at this point.
        const headers = AxiosHeaders.from(config.headers);
        headers.set("Authorization", `Bearer ${token}`);
        config.headers = headers;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error?.response?.status;

        // An expired or invalid token means the session is dead. Clear it and let
        // <ProtectedRoute> perform the redirect — never navigate imperatively from
        // here, which would fight React Router and can cause redirect loops.
        if (status === 401 && !isPublicAuthRequest(error?.config?.url)) {
            authSession.end();
        }

        const message = error?.response?.data?.message || error?.message || "Something went wrong";

        const normalized: ApiClientError = {
            status,
            message,
            error: error?.response?.data?.errors || [],
        };

        return Promise.reject(normalized);
    },
);


export default api;
