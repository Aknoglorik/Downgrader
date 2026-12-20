import React, { useState, useRef } from 'react';
import { convertItem, RarityColor } from '@/components/inventory/Item';
import type { CaseItem, Rarity } from '@/components/inventory/Item';

import './casecard.css';
import { useProfile } from '../helpers/useProfile';
import type { DetailCaseInfo } from '@/pages/Case';


interface MetaData {
    skin_float: number
    skin_float_name: string
    price: string
    is_souvenir: boolean
    collection_name: string
}

export interface CaseOut {
    id: number
    template_id: number
    skin_name: string
    item_type: string
    rarity: Rarity
    image_id: string
    metadata: MetaData
}

interface CaseOpenerProps {
    isLoading: boolean
    caseInfo: DetailCaseInfo | null
}


function getRandomItem(items: CaseItem[]): CaseItem {
    let index = Math.trunc(Math.random() * items.length)
    if (index >= items.length || index < 0)
        return items[items.length - 1];
    return items[index]
};


const CARD_WIDTH = 160;
const CARD_GAP = 10;
const TOTAL_CARDS = 50;
const WINNER_INDEX = 40;
const OPEN_TIME = 8000;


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
            {/* <span className="card-name">{item.skin_name}</span> */}
            <img src={`/skins/${item.image_id}.png`} className="case_card__image" />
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

function OpenCaseBtn({price, disabled, onClick}: {price: string, disabled: boolean, onClick: () => Promise<void>}) {
    return (
        <button className="open-btn" onClick={onClick} disabled={disabled}>
            {disabled ? 'Открываем...' : `${price}₽`}
        </button>
    )
}

function WinnerItemPlacement({item, openBtn, onSellClick}: {item: CaseOut, openBtn: React.JSX.Element, onSellClick: () => Promise<void>}) {
    return (
        <div className="winner-banner" style={{ borderColor: RarityColor[item.rarity] }}>
            <img src={`/skins/${item.image_id!}.png`} className='case_card__image' style={{height: "200px"}}/>
            <span style={{ color: RarityColor[item.rarity] }}>{item.skin_name}</span>
            <div className='winner-banner__buttons-wrapper'>
                <button className="open-btn" onClick={onSellClick}>Продать {item.metadata.price}₽</button>
                {openBtn}
            </div>
        </div>
    )
}


export default function CaseOpener({isLoading, caseInfo}: CaseOpenerProps) {

    if (isLoading || !caseInfo) return null;

    const [tape, setTape] = useState<CaseItem[]>([]);
    const [isSpinning, setIsSpinning] = useState(false);
    const [winner, setWinner] = useState<CaseOut | null>(null);

    const [translateX, setTranslateX] = useState(0);
    const [transitionDuration, setTransitionDuration] = useState(0);

    const containerRef = useRef<HTMLDivElement>(null);

    const { fetchBalance, setBalance } = useProfile();

    if (tape.length < 1)
        setTape(Array.from({ length: TOTAL_CARDS }, () => getRandomItem(caseInfo.items)));

    const handleOpenCase = async () => {
        if (isSpinning) return;

        console.log({"how_many": 1, "case_type": caseInfo.key})
        let response = await fetch('/api/open-case/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({"how_many": 1, "case_type": caseInfo.key}),
        });
        if (!response.ok) return;
        let data: CaseOut[] = (await response.json())['skins']
        fetchBalance()

        setIsSpinning(true);
        setWinner(null);
        setTransitionDuration(0);
        setTranslateX(0);

        // const winningItem = getRandomItem(caseInfo.items);
        const winningItem = data[0];
        console.log(winningItem)
        if (winner) {
            const newTape = Array.from({ length: TOTAL_CARDS }, () => getRandomItem(caseInfo.items));
            newTape[WINNER_INDEX] = convertItem(winningItem);
            setTape(newTape);
        } else {
            tape[WINNER_INDEX] = convertItem(winningItem);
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
        
        let response = await fetch('/api/inventory/sell/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({"skin_ids": [winner.id]}),
        })
        if (!response.ok) return;
        let new_balance = (await response.json())['balance']
        setWinner(null);
        setBalance(new_balance);
    };

    const open_btn = <OpenCaseBtn price={caseInfo.price} onClick={handleOpenCase} disabled={isSpinning} />;

    return (
        <div className="case-wrapper">
            {!winner && <Tape ref={containerRef} tape={tape} translateX={translateX} transitionDuration={transitionDuration} />}
            {!winner && open_btn}

            {winner && <WinnerItemPlacement item={winner} openBtn={open_btn} onSellClick={handleSellWin} />}

        </div>
    );
}
