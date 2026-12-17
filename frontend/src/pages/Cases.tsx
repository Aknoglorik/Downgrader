import CaseCard from "@/components/case/Card"

function CasesPage() {
    return (
        <main>
            <title>Лудка кейсов</title>
            <h1>Ограниченные кейсы</h1>
            <div className="case_card-grid">
                {Array.from({length: 10}, (_, i) => (
                    <CaseCard key={i} id={i.toString()}/>
                ))}
            </div>
            <h1>Обычные кейсы</h1>
            <div className="case_card-grid">
                {Array.from({length: 10}, (_, i) => (
                    <CaseCard key={i} id={i.toString()}/>
                ))}
            </div>
        </main>
    )
}

export default CasesPage
