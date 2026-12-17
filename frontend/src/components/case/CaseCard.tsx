// import React from "react"
import { NavLink } from "react-router"


interface CaseCardProps {
    id: string
}


function CaseCard({id}: CaseCardProps) {
    return (
        <NavLink to={`/case/${id}`}>
            Кейс {id}
        </NavLink>
    )
}

export default CaseCard
