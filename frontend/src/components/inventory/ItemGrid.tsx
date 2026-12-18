import Item from "./Item";


interface ItemGridProps {
    items: string[]
} 


function ItemGrid({items}: ItemGridProps) {

    return (
        <div className="item-grid">
            {Array.from(items, (name) => <Item name={name}/>)}
        </div>
    )
}

export default ItemGrid
