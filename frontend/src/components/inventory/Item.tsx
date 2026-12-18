import './item.css'


export const RarityColor = {
    ConsumerGrade: '#ffffff',
    IndustrialGrade: '#62c5fb',
    MilSpecGrade: '#4b69ff',
    Restricted: '#8847ff',
    Classified: '#d32ce6',
    Covert: '#eb4b4b',
    ExceedinglyRare: '#ebc84b'
} as const;


export type Rarity = keyof typeof RarityColor;


export interface CaseItem {
    skin_name: string
    item_type: string
    rarity: Rarity
    price: number
    chance: number
}



function Item({item}: {item: CaseItem}) {
    return (
        <div className="item">
            <img
                className="case_card__image"
                style={{border: `1px solid ${RarityColor[item.rarity]}`, width: "100%", height: "100%"}}
            />
            {item.skin_name}
        </div>
    )
}

export default Item
