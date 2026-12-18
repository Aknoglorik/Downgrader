import './item.css'


interface ItemProps {
    name: string
}


function Item({name}: ItemProps) {
    return (
        <div className="item">
            <img className="case_card__image" style={{border: "1px solid black", width: "100%", height: "100%"}} />
            {name}
        </div>
    )
}

export default Item
