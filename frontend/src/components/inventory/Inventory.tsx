import Item from "./Item";
import './inventory.css'


function Inventory() {
    let user_id = 1;

    if (user_id === undefined) {
        return (
            <h1>В аккаунд зайди другалек</h1>
        )
    }

    return (
        <div className="item-grid">
            {Array.from({length: 10}, (_, i) => <Item name={`UMP${i}`}/>)}
        </div>
    )
}

export default Inventory
