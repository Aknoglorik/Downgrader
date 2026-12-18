import ItemGrid from "./ItemGrid";
import './inventory.css'


function Inventory() {
    let user_id = 1;

    if (user_id === undefined) {
        return (
            <h1>В аккаунд зайди другалек</h1>
        )
    }

    return (
        <ItemGrid items={Array.from({length: 10}, (_, i) => `UMP${i}`)} />
    )
}

export default Inventory
