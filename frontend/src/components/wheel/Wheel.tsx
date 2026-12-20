import { useEffect, useState } from "react";
import ItemGrid from "../inventory/ItemGrid";
import type { InventoryItem } from "../inventory/Item";
import Item, { IItem } from "../inventory/Item";

import './wheel.css'
import { useChosenItems } from "../helpers/useChosenItems";


export interface WheelItem {
    name: string
    color: string
    chance: number
}


function getItemAngles(items: WheelItem[], index: number): number[] {
    let cumulative_chance_before_winner = 0;
    let max_chance = items.reduce((acc, i) => acc += i.chance, 0);

    for (let i = 0; i < index; i++) {
        const item = items[i];
        cumulative_chance_before_winner += item.chance;
    }
    let angle1 = cumulative_chance_before_winner / max_chance * 360;
    let angle2 = (cumulative_chance_before_winner + items[index].chance) / max_chance * 360;
   
    return [angle1, angle2]
}


function getWinner(items: WheelItem[]): {item: WheelItem, index: number, iitem: InventoryItem | null} {
    const rand = Math.random();
    let cumulative = 0;
    let max_chance = items.reduce((acc, i) => acc += i.chance, 0);
    for (const item of items) {
        let norm_chance = item.chance / max_chance;
        cumulative += norm_chance;
        if (rand <= cumulative) return {item: item, index: items.indexOf(item), iitem: null};
    }
    return {item: items[0], index: 0, iitem: null};

    // TODO! shold be fetch('downgrade')
}


interface WheelProps {
    items: WheelItem[]
    thickness: number
    isSpinning: boolean
    rotation: number
}


function Wheel({ items, thickness, isSpinning, rotation }: WheelProps) {
    const max_chance = items.reduce((acc, i) => acc + i.chance, 0);
    const r = 1 - thickness / 2;
    const circumference = 2 * Math.PI * r;
    let cumulative_chance = 0;

    return (
        <svg className="wheel-svg" viewBox="-1.05 -1.05 2.1 2.1"
            style={{
                transform: `rotate(${rotation - 90}deg)`,
                transition: isSpinning ? 'transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)' : 'none',
            }}
        >
            {items.map((item) => {
                const norm_chance = item.chance / max_chance;
                const dashLength = norm_chance * circumference;
                const dashOffset = -cumulative_chance * circumference;
                
                cumulative_chance += norm_chance;

                return (
                    <circle
                        key={item.name}
                        r={r}
                        cx={0}
                        cy={0}
                        fill="none"
                        stroke={item.color}
                        strokeWidth={thickness}
                        strokeDasharray={`${dashLength} ${circumference}`}
                        strokeDashoffset={dashOffset}
                        style={{
                            transition: isSpinning 
                                ? 'none' 
                                : 'stroke-dasharray 0.4s ease-out, stroke-dashoffset 0.4s ease-out',
                        }}
                    />
                );
            })}
        </svg>
    );
}


function ItemPlaceholder({item=null, img=undefined}: {item: InventoryItem | null, img?: string}) {
    if (!item)
        return <Item item={{skin_name: '', item_type: '', rarity: 'None', price: 0, chance: 0}} img={img}/>
    return <IItem item={item} is_chosen={false} onClick={() => null} />
}


function ChanceButton({chance, enabled}: {chance: number, enabled: boolean}) {
    const { winChance, setWinChance } = useChosenItems();
    let default_btn = 'chance-btn'
    let active_btn = 'active-chance-btn'
    
    return <button disabled={!enabled} className={(winChance == chance)? active_btn : default_btn} onClick={() => setWinChance(chance)}>{chance}%</button>
}

function DefaultChanceBtnGrid({enabled}: {enabled: boolean}) {
    return (
        <div className="grid__chance-btn">
            <ChanceButton enabled={enabled} chance={1}  />
            <ChanceButton enabled={enabled} chance={5}  />
            <ChanceButton enabled={enabled} chance={10} />
            <ChanceButton enabled={enabled} chance={20} />
            <ChanceButton enabled={enabled} chance={50} />
            <ChanceButton enabled={enabled} chance={75} />
            <ChanceButton enabled={enabled} chance={90} />
        </div>
    )
}


function WheelButton({isSpinning, onClick}: {isSpinning: boolean, onClick: () => void}) {
    return (
        <div className="wheel-center">
            <button 
                className={`center-spin-btn ${isSpinning ? 'center-spin-btn--spinning' : ''}`} 
                onClick={onClick} 
                disabled={isSpinning}
            >
                <img className="center-spin-btn__img" src="/gabe.jpg" alt="" />
                <span className="center-spin-btn__text">КРУТИТЬ</span>
            </button>
        </div>
    )
}


function WheelOpener({thickness = 0.05}) {
    const [isSpinning, setIsSpinning] = useState(false);
    const [rotation, setRotation] = useState(0);
    const [winner, setWinner] = useState<{item: WheelItem, iitem: InventoryItem | null} | null>(null);
    
    const { chosenItems, toggleItem, clear, winChance, setWinChance } = useChosenItems();

    useEffect(() => {
        if (winChance <= 0) {
            setWinChance(50);
        }
    }, [winChance, setWinChance]);

    const safeWinChance = winChance <= 0 ? 50 : winChance;
    const win_or_lose_items: WheelItem[] = [
        {name: 'win', color: 'var(--accent-1-clr)', chance: safeWinChance},
        {name: 'lose', color: '#00000073', chance: 100 - safeWinChance},
    ]
    useEffect(() => {
        fetch('/')
    }, [chosenItems])

    function spinWheel(items: WheelItem[]) {
        return async () => {
            if (isSpinning) return;

            // let response = await fetch('/api/open-downgrade/', {
            //     method: 'POST',
            //     headers: {
            //         'Content-Type': 'application/json',
            //     },
            //     body: JSON.stringify({"skin_ids": chosenItems.map((item) => item.id)}),
            // });
            // if (!response.ok) return;
            // let data = await response.json()

            // response = await fetch('/api/inventory/skin', {
            //     method: 'GET',
            //     headers: {
            //         'Content-Type': 'application/json',
            //     },
            //     body: JSON.stringify({"skin_id": data.skin_instance_id}),
            // });
            
            // let index = items.map((item) => item.name).indexOf(data.result);
            // let item = items[index]

            // if (!response.ok) return;
            // let iitem: InventoryItem = await response.json()

            setIsSpinning(true);
            setWinner(null)

            const {item, index, iitem} = getWinner(items);

            let [angle1, angle2] = getItemAngles(items, index)
            
            let targetSectorAngle = angle1 + Math.random() * (angle2 - angle1);

            const extraSpins = 360 * 5;
            const targetRotation = 360 - targetSectorAngle;
            const currentNormalized = rotation % 360;
            const newRotation = rotation + extraSpins + ((targetRotation - currentNormalized + 360) % 360);

            setRotation(newRotation);

            setTimeout(() => {
                setIsSpinning(false);
                setWinner({item: item, iitem: iitem});
                clear();
            }, 4000);
        };
    }

    return (
        <div className="hollow-wheel-container">
            <ItemGrid>
                {
                    Array.from({length: 3}, (_, i) => (
                        chosenItems.length > i
                            ? <IItem item={chosenItems[i]} is_chosen={false} onClick={() => toggleItem(chosenItems[i])}/>
                            : <ItemPlaceholder item={null} img='/plus.png' />
                    ))
                }
            </ItemGrid>
            <div className="wheel-wrapper">
                <div className="pointer">▼</div>
                <Wheel items={win_or_lose_items} thickness={thickness} isSpinning={isSpinning} rotation={rotation} />

                <WheelButton isSpinning={isSpinning} onClick={spinWheel(win_or_lose_items)} />
            </div>
            
            <div style={{display: "flex", flexDirection: "column"}}>
                <ItemGrid>
                    {winner && winner.item.name==='win'  && <ItemPlaceholder item={winner.iitem} />}
                    {!winner && <ItemPlaceholder item={null} img='/winner_template.webp'/>}
                    {winner && winner.item.name==='lose' && <ItemPlaceholder item={null} img='/winner_template.webp'/>}
                </ItemGrid>
                <DefaultChanceBtnGrid enabled={!isSpinning} />
            </div>
        </div>
    );
}

export default WheelOpener;
