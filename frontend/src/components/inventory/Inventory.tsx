import Item from "./Item";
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
        <ItemGrid>
            <Item item={{
                skin_name: 'AAA',
                item_type:'weapon',
                rarity: "MilSpecGrade",
                price: 0,
                chance: 10,
            }}/>
        </ItemGrid>
    )
}

export default Inventory
