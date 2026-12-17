// import React from "react"
import { NavLink } from "react-router"

import './casecard.css'


interface CardProps {
    id: string
}


function Card({id}: CardProps) {
    return (
        <NavLink className="case_card" to={`/case/${id}`}>
            Кейс {id}
        </NavLink>
    )
}

export default Card
