import React, { useState, useRef, useEffect } from 'react';
import './casecard.css';


const RarityColor = {
    ConsumerGrade: '#ffffff',
    IndustrialGrade: '#62c5fb',
    MilSpecGrade: '#4b69ff',
    Restricted: '#8847ff',
    Classified: '#d32ce6',
    Covert: '#eb4b4b',
    ExceedinglyRare: '#ebc84b'
} as const;

type Rarity = keyof typeof RarityColor;

interface CaseItem {
    skin_name: string
    item_type: string
    rarity: Rarity
    price: number
    chance: number
}

interface CaseOut {
    name: string
    price: number
    items: CaseItem[]
}

interface CaseOpenerProps {
    case_url: string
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


export default function CaseOpener({case_url}: CaseOpenerProps) {
    const [isLoading, setIsLoading] = useState(true);
    const [caseInfo, setCaseInfo] = useState<CaseOut | null>(null);

    const [tape, setTape] = useState<CaseItem[]>([]);
    const [isSpinning, setIsSpinning] = useState(false);
    const [winner, setWinner] = useState<CaseItem | null>(null);

    const [translateX, setTranslateX] = useState(0);
    const [transitionDuration, setTransitionDuration] = useState(0);

    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        fetch(case_url)
            .then((res) => {
                if (!res.ok) throw new Error('Ошибка сети');
                return res.json();
            })
            .then((data) => {
                setCaseInfo(data);
                setIsLoading(false);
            })
            .catch((_) => {
                setCaseInfo({
                    name: '404 case',
                    price: 67,
                    items: [
                        {skin_name: '6', item_type: 'knife', rarity: "Covert", price: 10, chance: 50},
                        {skin_name: '7', item_type: 'knife', rarity: "Covert", price: 10, chance: 50},
                    ]
                });
                setIsLoading(false);
            });
    }, []);

    if (isLoading || !caseInfo) return null;

    const case_info: CaseOut = caseInfo;

    if (tape.length < 1)
        setTape(Array.from({ length: TOTAL_CARDS }, () => getRandomItem(case_info.items)));

    const handleOpenCase = async () => {
        if (isSpinning) return;

        setIsSpinning(true);
        setWinner(null);
        setTransitionDuration(0);
        setTranslateX(0);

        const winningItem = getRandomItem(case_info.items);
        if (winner) {
            const newTape = Array.from({ length: TOTAL_CARDS }, () => getRandomItem(case_info.items));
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
