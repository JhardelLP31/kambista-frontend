export type UserRole = 'user' | 'admin';

export interface AuthUser {
    id: string;
    nombre: string;
    email: string;
    rol: UserRole;
}

export interface StoredSession {
    accessToken: string;
    refreshToken: string;
    user: AuthUser;
}

const SESSION_STORAGE_KEY = 'kambista.session';

function isValidStoredSession(value: unknown): value is StoredSession {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    const candidate = value as Partial<StoredSession>;
    const user = candidate.user as Partial<AuthUser> | undefined;

    return (
        typeof candidate.accessToken === 'string' &&
        candidate.accessToken.length > 0 &&
        typeof candidate.refreshToken === 'string' &&
        candidate.refreshToken.length > 0 &&
        typeof user === 'object' &&
        user !== null &&
        typeof user.id === 'string' &&
        user.id.length > 0 &&
        typeof user.nombre === 'string' &&
        typeof user.email === 'string' &&
        (user.rol === 'user' || user.rol === 'admin')
    );
}

export const authStorage = {
    getSession(): StoredSession | null {
        try {
            const raw = localStorage.getItem(SESSION_STORAGE_KEY);
            if (!raw) {
                return null;
            }

            const parsed: unknown = JSON.parse(raw);
            if (!isValidStoredSession(parsed)) {
                localStorage.removeItem(SESSION_STORAGE_KEY);
                return null;
            }

            return parsed;
        } catch {
            localStorage.removeItem(SESSION_STORAGE_KEY);
            return null;
        }
    },

    setSession(session: StoredSession): void {
        try {
            localStorage.setItem(SESSION_STORAGE_KEY,JSON.stringify(session));
        } catch {
            // Ignora fallos de cuota/modo privado sin romper el flujo en memoria
        }
    },

    clearSession(): void {
        try {
            localStorage.removeItem(SESSION_STORAGE_KEY);
        } catch {
            // Ignora errores de acceso a storage 
        }
    },
}