import CaseCard from "@/components/case/Card"
import type { CaseOut } from "@/components/case/CaseOpener"
import CaseCardGrid from "@/components/case/Grid"
import { useEffect, useState } from "react"


function CasesPage() {
    const [cases, setCases] = useState<CaseOut[] | null>(null)
    
    const load_data = async () => {
        let response = await fetch('/api/cases/');
        let data: CaseOut[] = (await response.json())['list'];
        console.log(data)
        setCases(data)
    }

    useEffect(() => {
            load_data()
    }, [])
    console.log(cases)
    return (
        <main>
            <title>Лудка кейсов</title>

            <h1>Ограниченные кейсы</h1>
            <CaseCardGrid>
                {cases && cases.map((item) => (
                    <CaseCard key={item.name} id={item.name}/>
                ))}
            </CaseCardGrid>
        </main>
    )
}

export default CasesPage
