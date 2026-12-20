import CaseOpener from "@/components/case/CaseOpener"
import ItemGrid from "@/components/inventory/ItemGrid"
import { useEffect, useState } from "react";
import { useParams } from "react-router"
import Item, { type CaseItem } from "@/components/inventory/Item";
import type { CaseInfo } from "./Cases";



export interface DetailCaseInfo extends CaseInfo{
    items: CaseItem[]
}


function OpenCasePage() {
    let { name } = useParams();
    const [isLoading, setIsLoading] = useState(true);
    const [caseInfo, setCaseInfo] = useState<DetailCaseInfo | null>(null);

    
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
                setIsLoading(false);
            });
    }, []);

    if (isLoading || !caseInfo) return null;

    return (
        <main>
            <title>{`Кейсик #${caseInfo.name}`}</title>
            <div id="case-big-logo">
                <h1>{caseInfo.name}</h1>
                <img src={`/cases/${caseInfo.key}.png`} style={{width: "auto", height: "40vh"}} />
            </div>
            <CaseOpener isLoading={isLoading} caseInfo={caseInfo} />
            <ItemGrid>
                {Array.from(caseInfo.items, (item) => <Item item={item} />)}
            </ItemGrid>
        </main>
    )
}

export default OpenCasePage
