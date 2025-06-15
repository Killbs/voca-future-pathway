
import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { EnneagramType, enneagramTypes } from '@/data/enneagramTypes';
import { mascots } from '@/data/mascots';

interface User {
  name: string;
  email: string;
  avatarUrl?: string;
  hobbies?: string[];
  plan: 'Gratuito' | 'Premium';
  enneagramResult: EnneagramType | null;
  achievements: number[]; // Array de achievement IDs
  mascotId: number | null;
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
    const userMascot = mascots.find(m => m.enneagramId === randomResult.id);
    
    const mockUser: User = {
      name: 'Usuário Teste',
      email: email,
      plan: 'Gratuito',
      enneagramResult: randomResult,
      avatarUrl: "https://images.unsplash.com/photo-1535268647677-300dbf3d78d1?q=80&w=300&auto=format&fit=crop",
      hobbies: ["Fotografia", "Viagens", "Leitura", "Tecnologia", "Música"],
      achievements: [1, 2, 4],
      mascotId: userMascot ? userMascot.id : null,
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
