import CaseCard from "@/components/case/CaseCard"

function CasesPage() {
    return (
        <main>
            <h1>Кейсики</h1>
            {Array.from({length: 10}, (_, i) => (
                <CaseCard key={i} id={i.toString()}/>
            ))}
        </main>
    )
}

export default CasesPage
