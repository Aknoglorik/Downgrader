// import React from "react"
import { NavLink } from "react-router"

import './casecard.css'


interface CardProps {
    id: string
}


function Card({id}: CardProps) {
    return (
        <NavLink className="case_card" to={`/case/${id}`}>
            <img className="case_card__image" style={{border: "1px solid black", width: "100%", height: "100%"}} />
            <span>Кейс {id}</span>
        </NavLink>
    )
}

export default Card
