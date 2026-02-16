import { createContext, useContext, useState, useEffect } from 'react';
import { login as apiLogin, register as apiRegister, logout as apiLogout, checkAuth } from '../lib/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initAuth = async () => {
            try {
                const data = await checkAuth();
                if (data.isAuthenticated) {
                    setUser(data.user);
                }
            } catch (error) {
                // Not authenticated or error
                console.log("Not authenticated", error);
                setUser(null);
            } finally {
                setLoading(false);
            }
        };
        initAuth();
    }, []);

    const login = async (email, password) => {
        const data = await apiLogin({ email, password });
        setUser(data.user);
        return data;
    };

    const register = async (name, email, password) => {
        const data = await apiRegister({ name, email, password });
        // Optionally auto-login or require login. Here we assume auto-login if backend returns token? 
        // Backend register returns userId but doesn't set cookie strictly in my implementation (oops).
        // I should update backend to Login after Register or require login.
        // For now, let's assume valid registration -> redirect to login or auto login.
        // My backend register doesn't set cookie. So just return data.
        return data;
    };

    const logout = async () => {
        await apiLogout();
        setUser(null);
    };

    const updateUser = (userData) => {
        setUser(prev => ({ ...prev, ...userData }));
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
