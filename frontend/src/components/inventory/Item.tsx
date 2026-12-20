// import { useState } from 'react';
import type { CaseOut } from '../case/CaseOpener';
import './item.css'


export const RarityColor = {
    None: '#fffffffff',
    Consumer: '#ffffff',
    Base: '#ffffff',
    "Consumer Grade": '#ffffff',
    Industrial: '#62c5fb',
    "Industrial Grade": '#62c5fb',
    "Base Grade": '#62c5fb',
    MilSpec: '#4b69ff',
    "Mil-Spec Grade": '#4b69ff',
    "Mil-Spec": '#4b69ff',
    "High Grade": '#4b69ff',
    "High": '#4b69ff',
    Restricted: '#8847ff',
    Classified: '#d32ce6',
    Superior: '#d32ce6',
    Covert: '#eb4b4b',
    Extraordinary: '#eb4b4b',
    ExceedinglyRare: '#ebc84b',
    Exotic: '#ebc84b',
    Remarkable: '#ebc84b',
} as const;


export type Rarity = keyof typeof RarityColor;


export interface CaseItem {
    skin_name: string
    key: string
    item_type: string
    rarity: Rarity
    price: string
    chance: number
    image_id?: string
}

export function convertItem(item: CaseOut): CaseItem {
    return {
        skin_name: item.skin_name,
        key: item.image_id,
        item_type: item.item_type,
        rarity: item.rarity,
        price: item.metadata.price,
        chance: 0,
        image_id: item.image_id
    }
}


export interface InventoryItem extends CaseItem {
    id: number
}



function Item({item, img='/default_skin.png'}: {item: CaseItem, img?: string}) {
    return (
        <div className="item" style={{border: `1px solid ${RarityColor[item.rarity]}`}}>
            <img className="item_card__image" src={item.image_id? `/skins/${item.image_id}.png` : img} />
            <span className='item__text'>{item.skin_name}</span>
        </div>
    )
}

export function IItem({item, onClick, is_chosen = false}: {item: InventoryItem, onClick: () => void, is_chosen: boolean}) {
    return (
        <div className={is_chosen ? 'chosen-item' : 'item'} onClick={() => onClick()} style={{border: `1px solid ${RarityColor[item.rarity]}`}}>
            <img src={item.image_id? `/skins/${item.image_id}.png` : '/default_skin.png'} className="item_card__image" />
            <span className='item__text'>{item.skin_name}</span>
        </div>
    )
}

export default Item
