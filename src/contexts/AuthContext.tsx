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
  // Novos campos para a página de configurações
  cpf?: string;
  birthDate?: string;
  gender?: 'Masculino' | 'Feminino' | 'Outro' | 'Prefiro não informar';
  status?: 'Ensino Médio' | 'Universidade' | 'Transição de Carreira' | 'Já no mercado';
  areasOfInterest?: string[];
  targetProfession?: string;
  country?: string;
  state?: string;
  city?: string;
  journeyObjective?: 'Explorar' | 'Escolher profissão' | 'Me desenvolver' | 'Buscar vaga';
  notificationPreferences?: {
    newPaths?: boolean;
    newJobs?: boolean;
    communityUpdates?: boolean;
    mentorshipInvites?: boolean;
    challenges?: boolean;
  };
  notificationChannel?: 'email' | 'push' | 'platform';
  accessibilityPreferences?: {
    theme?: 'light' | 'dark' | 'system';
    animations?: boolean;
    fontSize?: 'small' | 'medium' | 'large';
    voiceOver?: boolean;
  };
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  login: (email: string) => void;
  logout: () => void;
  updateUser: (updatedData: Partial<User>) => void;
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
      // Mock de dados para os novos campos
      cpf: "123.456.789-00",
      birthDate: "1995-08-22",
      gender: 'Feminino',
      status: 'Transição de Carreira',
      areasOfInterest: ['Tecnologia', 'Design', 'Educação'],
      targetProfession: 'Desenvolvedor(a) de Software',
      country: 'Brasil',
      state: 'SP',
      city: 'São Paulo',
      journeyObjective: 'Explorar',
      notificationPreferences: {
        newPaths: true,
        newJobs: true,
        communityUpdates: false,
        mentorshipInvites: true,
        challenges: false,
      },
      notificationChannel: 'email',
      accessibilityPreferences: {
        theme: 'light',
        animations: true,
        fontSize: 'medium',
        voiceOver: false,
      }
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
  
  const updateUser = (updatedData: Partial<User>) => {
    setUser(currentUser => {
      if (!currentUser) return null;
      const newUser = { ...currentUser, ...updatedData };
      localStorage.setItem('user', JSON.stringify(newUser));
      return newUser;
    });
  };

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};
