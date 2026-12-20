import React, { useState, useRef } from 'react';
import { RarityColor } from '@/components/inventory/Item';
import type { CaseItem } from '@/components/inventory/Item';

import './casecard.css';


export interface CaseOut {
    name: string
    price: number
    items: CaseItem[]
}

interface CaseOpenerProps {
    isLoading: boolean
    caseInfo: CaseOut | null
}


function getRandomItem(items: CaseItem[]): CaseItem {
    const rand = Math.random() * 100;
    let cumulative = 0;
    for (const item of items) {
        cumulative += item.chance;
        if (rand <= cumulative) return item;
    }
    return items[0];
};


const CARD_WIDTH = 160;
const CARD_GAP = 10;
const TOTAL_CARDS = 50;
const WINNER_INDEX = 40;
const OPEN_TIME = 1000;


function Card({item}: {item: CaseItem}) {
    return (
        <div
            className="roulette-card"
            style={{
                width: `${CARD_WIDTH}px`,
                marginRight: `${CARD_GAP}px`,
                borderBottom: `4px solid ${RarityColor[item.rarity]}`,
            }}
        >
            <div className="card-glow" style={{ backgroundColor: RarityColor[item.rarity] }} />
            <span className="card-name">{item.skin_name}</span>
        </div>
    )
}

function Tape({ref, tape, translateX, transitionDuration}: {ref: React.RefObject<HTMLDivElement | null>, tape: CaseItem[], translateX: number, transitionDuration: number}) {
    return (        
        <div className="roulette-container" ref={ref}>
            <div className="center-marker" />
            <div
                className="roulette-tape"
                style={{
                    transform: `translate3d(${translateX}px, 0, 0)`,
                    transition: transitionDuration > 0 
                        ? `transform ${transitionDuration}s cubic-bezier(0.12, 0.8, 0.18, 1)` 
                        : 'none',
                }}
            >
                {tape.map((item, index) => (
                    <Card key={index} item={item} />
                ))}
            </div>
        </div>
    )
}

function OpenCaseBtn({disabled, onClick}: {disabled: boolean, onClick: () => Promise<void>}) {
    return (
        <button className="open-btn" onClick={onClick} disabled={disabled}>
            {disabled ? 'Открываем...' : 'Открыть кейс'}
        </button>
    )
}

function WinnerItemPlacement({item, openBtn, onSellClick}: {item: CaseItem, openBtn: React.JSX.Element, onSellClick: () => Promise<void>}) {
    return (
        <div className="winner-banner" style={{ borderColor: RarityColor[item.rarity] }}>
            <h3>Вы выиграли: <span style={{ color: RarityColor[item.rarity] }}>{item.skin_name}</span>!</h3>
            <div className='winner-banner__buttons-wrapper'>
                <button className="open-btn" onClick={onSellClick}>Продать</button>
                {openBtn}
            </div>
        </div>
    )
}


export default function CaseOpener({isLoading, caseInfo}: CaseOpenerProps) {

    if (isLoading || !caseInfo) return null;

    const [tape, setTape] = useState<CaseItem[]>([]);
    const [isSpinning, setIsSpinning] = useState(false);
    const [winner, setWinner] = useState<CaseItem | null>(null);

    const [translateX, setTranslateX] = useState(0);
    const [transitionDuration, setTransitionDuration] = useState(0);

    const containerRef = useRef<HTMLDivElement>(null);

    if (tape.length < 1)
        setTape(Array.from({ length: TOTAL_CARDS }, () => getRandomItem(caseInfo.items)));

    const handleOpenCase = async () => {
        if (isSpinning) return;

        let response = await fetch('/api/open-case/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({"how_many": 1, "case_type": caseInfo.name}),
        });
        if (!response.ok) return;
        let data = await response.json()

        setIsSpinning(true);
        setWinner(null);
        setTransitionDuration(0);
        setTranslateX(0);

        // const winningItem = getRandomItem(caseInfo.items);
        const winningItem = data['skin'];
        if (winner) {
            const newTape = Array.from({ length: TOTAL_CARDS }, () => getRandomItem(caseInfo.items));
            newTape[WINNER_INDEX] = winningItem;
            setTape(newTape);
        } else {
            tape[WINNER_INDEX] = winningItem;
            setTape(tape)
        } 

        // let winningItemResponse = await fetch('OpenCaseResponse');
        // if (!winningItemResponse.ok) return;
        
        // let winningItem: CaseItem = await (winningItemResponse).json();

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                if (!containerRef.current) return;

                const containerWidth = containerRef.current.offsetWidth;
                const itemFullWidth = CARD_WIDTH + CARD_GAP;

                const targetPosition = WINNER_INDEX * itemFullWidth + CARD_WIDTH / 2;
                const randomOffset = Math.floor(Math.random() * (CARD_WIDTH - 40)) - (CARD_WIDTH - 40) / 2;
                const finalTranslate = -(targetPosition - containerWidth / 2 + randomOffset);

                setTransitionDuration(Math.trunc(OPEN_TIME / 1000));
                setTranslateX(finalTranslate);

                setTimeout(() => {
                    setIsSpinning(false);
                    setWinner(winningItem);
                }, OPEN_TIME);
            });
        });
    };

    const handleSellWin = async () => {
        if (!winner) return;

        setWinner(null);
        // fetch('')
        // TODO! POST SELL LAST ITEM
    };

    const open_btn = <OpenCaseBtn onClick={handleOpenCase} disabled={isSpinning} />;

    return (
        <div className="case-wrapper">
            {!winner && <Tape ref={containerRef} tape={tape} translateX={translateX} transitionDuration={transitionDuration} />}
            {!winner && open_btn}

            {winner && <WinnerItemPlacement item={winner} openBtn={open_btn} onSellClick={handleSellWin} />}

        </div>
    );
}
