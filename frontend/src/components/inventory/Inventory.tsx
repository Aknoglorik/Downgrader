import { useChosenItems } from "../helpers/useChosenItems";
// import Item from "./Item";
import { IItem, type InventoryItem } from "./Item";
import ItemGrid from "./ItemGrid";
import './inventory.css'


function Inventory() {
    const { toggleItem, isChosen } = useChosenItems();

    let user_id = 1;

    if (user_id === undefined) {
        return (
            <h1>В аккаунд зайди другалек</h1>
        )
    }

    let items: InventoryItem[] = [
        {
                id: 1,
                skin_name: 'AAA',
                item_type:'weapon',
                rarity: "MilSpecGrade",
                price: 0,
                chance: 10,
        },
        {
                id: 2,
                skin_name: 'BBB',
                item_type:'weapon',
                rarity: "Classified",
                price: 0,
                chance: 10,
        },
        {
                id: 3,
                skin_name: 'CCC',
                item_type:'weapon',
                rarity: "Classified",
                price: 0,
                chance: 10,
        },
        {
                id: 4,
                skin_name: 'DDD',
                item_type:'weapon',
                rarity: "Classified",
                price: 0,
                chance: 10,
        }
    ]

    return (
        <ItemGrid>
            {items.map((item) => (<IItem item={item} is_chosen={isChosen(item.id)} onClick={() => toggleItem(item)}/>))}
        </ItemGrid>
    )
}

export default Inventory
