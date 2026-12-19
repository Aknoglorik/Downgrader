import { useLocalStorage } from "@/components/helpers/useLocalStorage"
import { useChosenItems } from "../helpers/useChosenItems";
// import Item from "./Item";
import { IItem, type InventoryItem } from "./Item";
import ItemGrid from "./ItemGrid";
import './inventory.css'


function Inventory({need_choose=false}) {
    const [userId] = useLocalStorage<number | null>('user_id', null)
    const { toggleItem, isChosen } = (need_choose)
        ? useChosenItems()
        : {toggleItem: undefined, isChosen: undefined};

    if (userId === null) {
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
    console.log(toggleItem)
    return (
        <ItemGrid>
            {items.map((item) => (<IItem item={item} is_chosen={(isChosen)? isChosen(item.id): false} onClick={toggleItem? (() => toggleItem(item)) : () => null}/>))}
        </ItemGrid>
    )
}

export default Inventory
