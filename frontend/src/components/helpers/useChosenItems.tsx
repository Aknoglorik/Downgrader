import { createContext, useContext, useState, type ReactNode } from 'react';
import type { InventoryItem } from '../inventory/Item';

interface ChosenContextType {
    chosenItems: InventoryItem[]
    toggleItem: (item: InventoryItem) => void
    isChosen: (id: number) => boolean
    clear: () => void
    winChance: number
    setWinChance: (_: number) => void
    isSpinning: boolean
    setIsSpinning: (_: boolean) => void
}

const ChosenItemsContext = createContext<ChosenContextType | null>(null);

export function ChosenItemsProvider({ children }: { children: ReactNode }) {
    const [isSpinning, setIsSpinning] = useState(false);
    const [chosenItems, setChosenItems] = useState<InventoryItem[]>([]);
    const [winChance, setWinChance] = useState<number>(0);

    const toggleItem = (item: InventoryItem) => {
        if (chosenItems.length === 3 && !chosenItems.some((el) => el.id === item.id))
        {
            setChosenItems((prev) => [...prev.slice(1, 3), item])
            return
        }

        setChosenItems((prev) =>
            prev.some((el) => el.id === item.id)
                ? prev.filter((el) => el.id !== item.id)
                : [...prev, item]
        );
    };

    const isChosen = (id: number) => chosenItems.some((el) => el.id === id);
    const clear = () => setChosenItems([]);

    return (
        <ChosenItemsContext.Provider value={{ chosenItems, toggleItem, isChosen, clear, winChance, setWinChance, isSpinning, setIsSpinning }}>
            {children}
        </ChosenItemsContext.Provider>
    );
}

export function useChosenItems() {
    const context = useContext(ChosenItemsContext);
    if (!context) {
        throw new Error('useChosenItems должен использоваться внутри ChosenItemsProvider');
    }
    return context;
}
