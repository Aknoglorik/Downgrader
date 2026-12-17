import { useParams } from "react-router"


function OpenCasePage() {
    let { name } = useParams()

    return (
        <main>
            <h1>Кейсик #{name}</h1>
        </main>
    )
}

export default OpenCasePage
