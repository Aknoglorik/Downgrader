import CaseCard from "@/components/case/Card"
import CaseCardGrid from "@/components/case/Grid"
import { useEffect, useState } from "react"


export interface CaseInfo {
    key: string
    name: string
    price: string
}


function CasesPage() {
    const [cases, setCases] = useState<CaseInfo[] | null>(null)
    
    const load_data = async () => {
        let response = await fetch('/api/cases/');
        let data: CaseInfo[] = (await response.json())['list'];
        setCases(data)
    }

    useEffect(() => {
            load_data()
    }, [])

    return (
        <main>
            <title>Лудка кейсов</title>

            <h1>Ограниченные кейсы</h1>
            <CaseCardGrid>
                {cases && cases.map((item) => (
                    <CaseCard key={item.key} id={item.key} name={item.name} price={item.price} />
                ))}
            </CaseCardGrid>
        </main>
    )
}

export default CasesPage
