import { createContext, useContext, useState, type ReactNode } from 'react';
import { useLocalStorage } from './useLocalStorage';


interface ChosenContextType {
    logged: boolean
    setLogged: (_: boolean) => void
    balance: number
    setBalance: (_: number) => void
    userId: number | null
    setUserId: (_: number | null) => void
    picture: string
    setPicture: (_:string) => void
    name: string
    setName: (_:string) => void
    fetchBalance: () => void
    login: (_: string) => Promise<boolean>
    logout: () => void
}

const ProfileContext = createContext<ChosenContextType | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {    
    let [userId, setUserId] = useLocalStorage<number | null>('user_id', null);
    const [logged, setLogged] = useState<boolean>(userId!==null);

    let [balance, setBalance] = useLocalStorage<number>('balance', 0);
    let [picture, setPicture] = useLocalStorage<string>('picture', '/default_skin.png');
    let [name, setName] = useLocalStorage<string>('name', '');

    async function fetchBalance() {
        let response = await fetch('/api/me/1')
        if (!response.ok) return
        let data = await response.json()
        setBalance(data.balance)
    }

    async function login(steam_url: string) {
        setUserId(1)
        setLogged(true)
        setBalance(Number(230))
        setName('Полубуббубуб')
        console.log(name, balance);
        
        // setPicture()
        return true
        let response = await fetch('/login/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ steam_url: steam_url }),
        });
        
        if (!response.ok) return false
        let data: {user_id: number, name: string, balance: string} = await response.json()
        setUserId(data.user_id)
        setLogged(true)
        setBalance(Number(data.balance))
        setName(data.name)
        // setPicture()
        return true
    }

    function logout() {
        setUserId(null)
        setLogged(false)
        setBalance(0)
        setName('')
    }

    return (
        <ProfileContext.Provider value={{ logged, setLogged, balance, setBalance, userId, setUserId, picture, setPicture, name, setName, fetchBalance, login, logout }}>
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
