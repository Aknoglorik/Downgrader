import CaseOpener from "@/components/case/CaseOpener"
import ItemGrid from "@/components/inventory/ItemGrid"
import { useEffect, useState } from "react";
import { useParams } from "react-router"
import type { CaseOut } from '@/components/case/CaseOpener'
import Item from "@/components/inventory/Item";


function OpenCasePage() {
    let { name } = useParams();
    const [isLoading, setIsLoading] = useState(true);
    const [caseInfo, setCaseInfo] = useState<CaseOut | null>(null);

    
    if (!name) return null;

    useEffect(() => {
        fetch(`/api/case/${name}/`)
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

    return (
        <main>
            <title>{`Кейсик #${name}`}</title>
            <div id="case-big-logo">
                <h1>Кейсик #{name}</h1>
                <img style={{border: "1px solid black", width: "80vw", height: "40vh"}} />
            </div>
            <CaseOpener isLoading={isLoading} caseInfo={caseInfo} />
            <ItemGrid>
                {Array.from(caseInfo.items, (item) => <Item item={item} />)}
            </ItemGrid>
        </main>
    )
}

export default OpenCasePage
