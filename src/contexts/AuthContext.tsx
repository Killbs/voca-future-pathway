
import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { EnneagramType, enneagramTypes } from '@/data/enneagramTypes';

interface User {
  name: string;
  email: string;
  plan: 'Gratuito' | 'Premium';
  enneagramResult: EnneagramType | null;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  login: (email: string) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = (email: string) => {
    // Mock de dados do usuário com um resultado de eneagrama aleatório para simulação
    const randomResult = enneagramTypes[Math.floor(Math.random() * enneagramTypes.length)];
    const mockUser: User = {
      name: 'Usuário Teste',
      email: email,
      plan: 'Gratuito',
      enneagramResult: randomResult,
    };
    localStorage.setItem('user', JSON.stringify(mockUser));
    setUser(mockUser);
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
    // Redireciona para a home page após o logout para uma melhor UX
    window.location.href = '/';
  };

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
