import React, { createContext, useState, useEffect, ReactNode, useCallback, useContext } from 'react';
import { User } from '../types';
import { DataContext } from './DataContext';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  loginWithGoogle: (email: string) => Promise<void>;
  requestVerification: (email: string) => Promise<void>;
  logout: () => void;
  verifyEmail: (code: string) => Promise<void>;
  unverifiedUserEmail: string | null;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [unverifiedUserEmail, setUnverifiedUserEmail] = useState<string | null>(null);
  const dataContext = useContext(DataContext);

  useEffect(() => {
    try {
      const storedUser = window.localStorage.getItem('inkwellUser');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
      const storedUnverifiedEmail = window.localStorage.getItem('inkwellUnverifiedEmail');
       if (storedUnverifiedEmail) {
        setUnverifiedUserEmail(JSON.parse(storedUnverifiedEmail));
      }
    } catch (error)
 {
      console.error('Failed to load user from localStorage', error);
      window.localStorage.removeItem('inkwellUser');
      window.localStorage.removeItem('inkwellUnverifiedEmail');
    }
  }, []);

  const updateUserInStorage = (userData: User | null) => {
    try {
      if (userData) {
        window.localStorage.setItem('inkwellUser', JSON.stringify(userData));
      } else {
        window.localStorage.removeItem('inkwellUser');
      }
    } catch (error) {
       console.error('Failed to save user to localStorage', error);
    }
  }

  const updateUnverifiedUserEmailInStorage = (email: string | null) => {
    try {
      if (email) {
        window.localStorage.setItem('inkwellUnverifiedEmail', JSON.stringify(email));
      } else {
        window.localStorage.removeItem('inkwellUnverifiedEmail');
      }
    } catch (error) {
       console.error('Failed to save unverified email to localStorage', error);
    }
  }

  const signup = useCallback(async (email: string, password: string): Promise<void> => {
    if (!dataContext) throw new Error("DataContext not available");
    const { findUserByEmail, createUser } = dataContext;

    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (findUserByEmail(email)) {
          reject(new Error('An account with this email already exists.'));
          return;
        }
        createUser(email, password);
        setUnverifiedUserEmail(email);
        updateUnverifiedUserEmailInStorage(email);
        resolve();
      }, 500);
    });
  }, [dataContext]);

  const login = useCallback(async (email: string, password: string): Promise<void> => {
    if (!dataContext) throw new Error("DataContext not available");
    const { findUserByEmail } = dataContext;

    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const userToLogin = findUserByEmail(email);
        if (!userToLogin) {
          reject(new Error('No account found with this email.'));
          return;
        }
        if (userToLogin.password !== password) {
          reject(new Error('Incorrect password.'));
          return;
        }
        if (!userToLogin.isVerified) {
          setUnverifiedUserEmail(email);
          updateUnverifiedUserEmailInStorage(email);
          reject(new Error('Account not verified. A new verification code has been sent.'));
          return;
        }
        setUser(userToLogin);
        updateUserInStorage(userToLogin);
        resolve();
      }, 500);
    });
  }, [dataContext]);

  const loginWithGoogle = useCallback(async (email: string): Promise<void> => {
    if (!dataContext) throw new Error("DataContext not available");
    const { findUserByEmail, createUser, updateUser } = dataContext;

    return new Promise((resolve) => {
        setTimeout(() => {
            let userToLogin = findUserByEmail(email);
            
            if (!userToLogin) {
                // Create a new user if they don't exist
                userToLogin = createUser(email, `google-user-${Date.now()}`); // Dummy password
            }

            // Ensure the user is marked as verified, as Google handles this.
            const verifiedUser = { ...userToLogin, isVerified: true };
            updateUser(verifiedUser); // This will update the user in the data context

            // Log them in
            setUser(verifiedUser);
            updateUserInStorage(verifiedUser);
            
            resolve();
        }, 500); // Simulate network delay
    });
}, [dataContext]);

  const requestVerification = useCallback(async (email: string): Promise<void> => {
    // This function now just prepares for verification
    return new Promise(resolve => {
        setTimeout(() => {
            setUnverifiedUserEmail(email);
            updateUnverifiedUserEmailInStorage(email);
            resolve();
        }, 200);
    });
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    updateUserInStorage(null);
  }, []);

  const verifyEmail = useCallback(async (code: string): Promise<void> => {
    if (!dataContext) throw new Error("DataContext not available");
    const { findUserByEmail, updateUser } = dataContext;

    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (code !== '324534') {
                reject(new Error('Invalid verification code.'));
                return;
            }
            if (!unverifiedUserEmail) {
                reject(new Error('No email to verify. Please try logging in again.'));
                return;
            }
            const userToVerify = findUserByEmail(unverifiedUserEmail);
            if (!userToVerify) {
                reject(new Error('User not found during verification.'));
                return;
            }
            const verifiedUser = { ...userToVerify, isVerified: true };
            updateUser(verifiedUser);
            setUser(verifiedUser);
            updateUserInStorage(verifiedUser);
            setUnverifiedUserEmail(null);
            updateUnverifiedUserEmailInStorage(null);
            resolve();
        }, 500);
    });
  }, [dataContext, unverifiedUserEmail]);

  return (
    <AuthContext.Provider value={{ user, login, signup, loginWithGoogle, requestVerification, logout, verifyEmail, unverifiedUserEmail }}>
      {children}
    </AuthContext.Provider>
  );
};