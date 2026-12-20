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
    deleteAcc: () => void
}

const ProfileContext = createContext<ChosenContextType | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {    
    let [userId, setUserId] = useLocalStorage<number | null>('user_id', null);
    const [logged, setLogged] = useState<boolean>(userId!==null);

    let [balance, setBalance] = useLocalStorage<number>('balance', 0);
    let [picture, setPicture] = useLocalStorage<string>('picture', '/default_skin.png');
    let [name, setName] = useLocalStorage<string>('name', '');

    async function fetchBalance() {
        let response = await fetch(`/api/me/${userId}`)
        if (!response.ok) return
        let data = await response.json()
        setBalance(data.balance)
    }

    async function login(steam_url: string) {
        let response = await fetch('/api/login/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ steam_url: steam_url }),
        });

        if (!response.ok) return false
        let data: {user_id: number, name: string, balance: string, avatar_url: string} = await response.json()
        setUserId(data.user_id)
        setLogged(true)
        setBalance(Number(data.balance))
        setName(data.name)
        setPicture(data.avatar_url)
        return true
    }

    function logout() {
        setUserId(null)
        setLogged(false)
        setBalance(0)
        setName('')
    }

    async function deleteAcc() {        
        await fetch('/api/delete-account/', {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ user_id: userId }),
        });

        setUserId(null)
        setLogged(false)
        setBalance(0)
        setName('')
    }

    return (
        <ProfileContext.Provider value={{ logged, setLogged, balance, setBalance, userId, setUserId, picture, setPicture, name, setName, fetchBalance, login, logout, deleteAcc }}>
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
