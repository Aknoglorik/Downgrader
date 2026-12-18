import CaseCard from "@/components/case/Card"
import CaseCardGrid from "@/components/case/Grid"

function CasesPage() {
    return (
        <main>
            <title>Лудка кейсов</title>

            <h1>Ограниченные кейсы</h1>
            <CaseCardGrid>
                {Array.from({length: 10}, (_, i) => (
                    <CaseCard key={i} id={i.toString()}/>
                ))}
            </CaseCardGrid>

            <h1>Обычные кейсы</h1>
            <CaseCardGrid>
                {Array.from({length: 10}, (_, i) => (
                    <CaseCard key={i} id={i.toString()}/>
                ))}
            </CaseCardGrid>
        </main>
    )
}

export default CasesPage
