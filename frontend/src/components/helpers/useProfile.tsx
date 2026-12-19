import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useLocalStorage } from './useLocalStorage';


interface ChosenContextType {
    logged: boolean
    setLogged: (_: boolean) => void
    balance: number
    setBalance: (_: number) => void
    userId: number | null
    setUserId: (_: number | null) => void
}

const ProfileContext = createContext<ChosenContextType | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
    let [userId, setUserId] = useLocalStorage<number | null>('user_id', null);
    const [logged, setLogged] = useState<boolean>(userId!==null);
    const [balance, setBalance] = useState<number>(0);
    // fetch('/api/me/1').then((response) => response.json()).then((data) => setBalance(data.balance))

    return (
        <ProfileContext.Provider value={{ logged, setLogged, balance, setBalance, userId, setUserId }}>
            {children}
        </ProfileContext.Provider>
    );
}

export function useProfile() {
    const context = useContext(ProfileContext);
    if (!context) {
        throw new Error('useProfile должен использоваться внутри ChosenItemsProvider');
    }
    return context;
}
