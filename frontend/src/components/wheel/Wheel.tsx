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


function createRingSegmentByChance(start_chance: number, end_chance: number, thickness: number) {
    const startAngle = start_chance * 360;
    const endAngle = end_chance * 360

    const outerR = 1;
    const innerR = 1 - thickness;

    const startRad = (startAngle * Math.PI) / 180;
    const endRad = (endAngle * Math.PI) / 180;

    const x1Outer = Math.cos(startRad) * outerR;
    const y1Outer = Math.sin(startRad) * outerR;
    const x2Outer = Math.cos(endRad) * outerR;
    const y2Outer = Math.sin(endRad) * outerR;

    const x1Inner = Math.cos(endRad) * innerR;
    const y1Inner = Math.sin(endRad) * innerR;
    const x2Inner = Math.cos(startRad) * innerR;
    const y2Inner = Math.sin(startRad) * innerR;

    const largeArc = endAngle - startAngle > 180 ? 1 : 0;

    return [
        `M ${x1Outer} ${y1Outer}`,
        `A ${outerR} ${outerR} 0 ${largeArc} 1 ${x2Outer} ${y2Outer}`,
        `L ${x1Inner} ${y1Inner}`,
        `A ${innerR} ${innerR} 0 ${largeArc} 0 ${x2Inner} ${y2Inner}`,
        'Z',
    ].join(' ');
};


function getItemAngles(items: WheelItem[], index: number): number[] {
    let cumulative_chance_before_winner = 0;
    let max_chance = items.reduce((acc, i) => acc += i.chance, 0);

    for (let i = 0; i < index; i++) {
        const item = items[i];
        cumulative_chance_before_winner += item.chance;
    }
    let angle1 = cumulative_chance_before_winner * 360;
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


function Wheel({items, thickness, isSpinning, rotation}: WheelProps) {
    let paths = [];
    let cumulative_chance = 0;
    let max_chance = items.reduce((acc, i) => acc += i.chance, 0);

    for (let i = 0; i < items.length - 1; i++) {
        const item = items[i];
        let norm_chance = item.chance / max_chance;
        paths.push(
            <path
                key={item.name}
                d={createRingSegmentByChance(cumulative_chance, cumulative_chance + norm_chance, thickness)}
                fill={item.color}
            />
        )
        cumulative_chance += norm_chance;
    }

    let last_index = items.length - 1;
    paths.push(
        <path
            key={items[last_index].name}
            d={createRingSegmentByChance(cumulative_chance, 1, thickness)}
            fill={items[last_index].color}
        />
    )

    return (
        <svg
            className="wheel-svg"
            viewBox="-1.05 -1.05 2.1 2.1"
            style={{
                transform: `rotate(${rotation - 90}deg)`,
                transition: isSpinning ? 'transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)' : 'none',
            }}
        >
            {paths}
        </svg>
    )
}


function ItemPlaceholder({item=null, img=undefined}: {item: InventoryItem | null, img?: string}) {
    if (!item)
        return <Item item={{skin_name: '', item_type: '', rarity: 'ConsumerGrade', price: 0, chance: 0}} img={img}/>
    return <IItem item={item} is_chosen={false} onClick={() => null} />
}


function WheelOpener({thickness = 0.1}) {
    const [isSpinning, setIsSpinning] = useState(false);
    const [rotation, setRotation] = useState(0);
    const [winner, setWinner] = useState<{item: WheelItem, iitem: InventoryItem | null} | null>(null);
    
    const { chosenItems, toggleItem, clear } = useChosenItems();

    const win_or_lose_items: WheelItem[] = [
        {name: 'win', color: 'var(--accent-1-clr)', chance: 1},
        {name: 'lose', color: '#00000073', chance: 1},
    ]
    useEffect(() => {
        fetch('/')
    }, [chosenItems])

    function spinWheel(items: WheelItem[]) {
        return async () => {
            if (isSpinning) return;

            let response = await fetch('/api/open-downgrade/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({"skin_ids": chosenItems.map((item) => item.id)}),
            });
            if (!response.ok) return;
            let data = await response.json()

            response = await fetch('/api/inventory/skin', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({"skin_id": data.skin_instance_id}),
            });
            
            let index = items.map((item) => item.name).indexOf(data.result);
            let item = items[index]

            if (!response.ok) return;
            let iitem: InventoryItem = await response.json()

            setIsSpinning(true);
            setWinner(null)

            // const {item, index, iitem} = getWinner(items);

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
                            : <ItemPlaceholder item={null}/>
                    ))
                }
            </ItemGrid>
            <div className="wheel-wrapper">
                <div className="pointer">▼</div>
                <Wheel items={win_or_lose_items} thickness={thickness} isSpinning={isSpinning} rotation={rotation} />

                {/* Полый центр (сюда можно поместить кнопку, счетчик или иконку) */}
                <div className="wheel-center">
                    <button className="center-spin-btn" onClick={spinWheel(win_or_lose_items)} disabled={isSpinning}>
                    {isSpinning ? '...' : 'КРУТИТЬ'}
                    </button>
                </div>
            </div>

            <ItemGrid>
                {winner && winner.item.name==='win'  && <ItemPlaceholder item={winner.iitem} />}
                {!winner && <ItemPlaceholder item={null} img='/winner_template.webp'/>}
                {winner && winner.item.name==='lose' && <ItemPlaceholder item={null} img='/winner_template.webp'/>}
            </ItemGrid>
        </div>
    );
}

export default WheelOpener;
