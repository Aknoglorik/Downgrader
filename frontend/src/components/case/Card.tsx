// import React from "react"
import { NavLink } from "react-router"

import './casecard.css'


interface CardProps {
    id: string
    name: string
    price: string
}


function Card({id, name, price}: CardProps) {
    return (
        <NavLink className="case_card" to={`/case/${id}`}>
            <span>{name}</span>
            <img src={`/cases/${id}.png`} className="case_card__image" />
            <span>{price}₽</span>
        </NavLink>
    )
}

export default Card
