"use client";
import React, { createContext, useContext, useEffect, useState } from 'react';
import { UserRole } from '@/utils/role-management';

interface UserProfile {
    id: string;
    profile_id: string; // This is user_profiles.id for loan parameters
    email: string;
    role: UserRole;
    first_name?: string;
    last_name?: string;
    phone?: string;
    created_at: string;
    email_confirmed_at?: string;
    last_sign_in_at?: string;
}

interface AuthContextType {
    user: UserProfile | null;
    role: UserRole | null;
    loading: boolean;
    isAuthenticated: boolean;
    refetch: () => void;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchUser = async () => {
        try {
            setLoading(true);

            // First get the current user role and basic info
            const roleResponse = await fetch('/api/auth/role');
            if (!roleResponse.ok) {
                setUser(null);
                return;
            }

            const roleData = await roleResponse.json();
            if (!roleData.role) {
                setUser(null);
                return;
            }

            // Then get the full user profile
            const userResponse = await fetch('/api/auth/me');
            if (userResponse.ok) {
                const userData = await userResponse.json();
                if (userData.success && userData.data) {
                    setUser({
                        ...userData.data,
                        role: roleData.role
                    });
                } else {
                    // Fallback to role-only data if profile fetch fails
                    setUser({
                        id: '',
                        profile_id: '',
                        email: '',
                        role: roleData.role,
                        created_at: new Date().toISOString()
                    });
                }
            } else {
                // Fallback to role-only data if profile fetch fails
                setUser({
                    id: '',
                    profile_id: '',
                    email: '',
                    role: roleData.role,
                    created_at: new Date().toISOString()
                });
            }
        } catch (error) {
            console.error('Error fetching user data:', error);
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUser();
    }, []);

    const refetch = () => {
        fetchUser();
    };

    const signOut = async () => {
        try {
            const response = await fetch('/api/auth/signout', {
                method: 'POST',
            });

            if (response.ok) {
                setUser(null);
                // Redirect to sign in page
                window.location.href = '/auth/signin';
            }
        } catch (error) {
            console.error('Error signing out:', error);
        }
    };

    const contextValue: AuthContextType = {
        user,
        role: user?.role || null,
        loading,
        isAuthenticated: !!user,
        refetch,
        signOut
    };

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

// Utility hooks for backward compatibility with existing RoleProvider
export function useRole() {
    const { role, loading, refetch } = useAuth();
    return { role, loading, refetch };
}

export function useIsSuperAdmin() {
    const { role } = useAuth();
    return role === 'super_admin';
}

export function useIsAgent() {
    const { role } = useAuth();
    return role === 'agent';
}

// Additional utility hooks
export function useUser() {
    const { user, loading, refetch } = useAuth();
    return { user, loading, refetch };
}

export function useIsAuthenticated() {
    const { isAuthenticated } = useAuth();
    return isAuthenticated;
}
