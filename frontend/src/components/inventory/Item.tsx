import './item.css'


interface ItemProps {
    name: string
}


function Item({name}: ItemProps) {
    return (
        <div className="item">
            {name}
        </div>
    )
}

export default Item
