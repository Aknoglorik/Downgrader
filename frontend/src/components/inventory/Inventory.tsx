import { useChosenItems } from "../helpers/useChosenItems";
// import Item from "./Item";
import { IItem, type InventoryItem } from "./Item";
import ItemGrid from "./ItemGrid";
import './inventory.css'
import { useProfile } from "../helpers/useProfile";
import { useEffect, useState } from "react";


function Inventory({need_choose=false}) {
    const { userId } = useProfile()
    const { toggleItem, isChosen, isSpinning } = (need_choose)
        ? useChosenItems()
        : {toggleItem: undefined, isChosen: undefined, isSpinning: undefined};

    if (userId === null) {
        return (
            <h1>В аккаунт зайди другалек</h1>
        )
    }
    let [items, setItems] = useState<InventoryItem[]>([]);


    useEffect(() => {
        fetch(`/api/inventory/${userId}/`).then((response) => {
            if (!response.ok) throw Error('aaa');
            return response.json()
        }).then((data) => {
            setItems(data['skins'])
        }).catch(() => null)
    }, [isSpinning])

    return (
        <ItemGrid>
            {items.map((item) => (<IItem item={item} is_chosen={(isChosen)? isChosen(item.id): false} onClick={(!isSpinning && toggleItem)? (() => toggleItem(item)) : () => null}/>))}
        </ItemGrid>
    )
}

export default Inventory
