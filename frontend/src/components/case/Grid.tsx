import React from 'react'
import './casecard.css'


interface GridProps {
    children: React.ReactNode
}


function Grid({children}: GridProps) {
    return (
        <div className="case_card-grid">
            {children}
        </div>
    )
}

export default Grid
