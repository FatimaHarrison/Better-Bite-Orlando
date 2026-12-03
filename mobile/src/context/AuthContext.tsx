import {
    createContext,
    useContext,
    useEffect,
    useState,
    ReactNode,
} from "react";

import {
    signIn as loginRequest,
    getCurrentUser,
    User,
} from "@/services/authService";

import {
    getToken,
    removeToken,
} from "@/services/tokenStorage";

import { ApiError } from "@/services/api";

interface AuthContextType {

    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;

    signIn: (
        email: string,
        password: string
    ) => Promise<void>;

    signOut: () => Promise<void>;

    updateUser: (updatedUser: User) => void;

}

const AuthContext = createContext<AuthContextType | undefined>(
    undefined
);

export function AuthProvider(
    { children }: { children: ReactNode }
) {

    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Restore existing session when the app opens
    useEffect(() => {

        const restoreSession = async () => {

            try {

                const token = await getToken();

                if (!token) return;

                const currentUser = await getCurrentUser();

                setUser(currentUser);

            } catch (error) {

                // Remove invalid or expired tokens only
                if (
                    error instanceof ApiError &&
                    error.status === 401
                ) {
                    await removeToken();
                }

                console.log("Unable to restore session.");

            } finally {

                setIsLoading(false);

            }

        };

        restoreSession();

    }, []);

    // Authenticate and update global user state
    const signIn = async (
        email: string,
        password: string
    ) => {

        const currentUser = await loginRequest(
            email,
            password
        );

        setUser(currentUser);

    };

    // Remove the stored session and reset authentication
const signOut = async () => {

    await removeToken();

    setUser(null);

};


const updateUser = (updatedUser: User) => {

    setUser((currentUser) => {

        if (!currentUser ||
            currentUser.id !== updatedUser.id) {

            return currentUser;

        }

        return {
            ...currentUser,
            ...updatedUser,
        };

    });

};


    return (

        <AuthContext.Provider
            value={{
                    user,
                    isAuthenticated: user !== null,
                    isLoading,
                    signIn,
                    signOut,
                    updateUser,
                }}
        >
            {children}
        </AuthContext.Provider>

    );

}

// Reusable authentication hook
export function useAuth() {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used within AuthProvider."
        );
    }

    return context;

}