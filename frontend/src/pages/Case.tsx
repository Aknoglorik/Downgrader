import ItemGrid from "@/components/inventory/ItemGrid"
import { useParams } from "react-router"


function OpenCasePage() {
    let { name } = useParams()

    return (
        <main>
            <title>{`Кейсик #${name}`}</title>
            <h1>Кейсик #{name}</h1>
            <img style={{border: "1px solid black", width: "80vw", height: "40vh"}} />
            <ItemGrid items={Array.from({length: 30}, (_, i) => `Крутой скин №${i}`)}/>
        </main>
    )
}

export default OpenCasePage
