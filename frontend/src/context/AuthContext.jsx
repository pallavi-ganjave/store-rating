import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

function readSavedUser() {
  try {
    return JSON.parse(localStorage.getItem('user'));
  } catch {
    return null;
  }
}

// Keeps track of who is logged in, and remembers it after a page refresh
export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSavedUser);

  function login(token, userData) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

// The first page each role sees after logging in
export function homePathFor(role) {
  if (role === 'admin') return '/admin';
  if (role === 'owner') return '/owner';
  return '/stores';
}
