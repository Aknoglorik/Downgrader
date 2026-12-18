import type React from "react";


interface ItemGridProps {
    children: React.ReactNode[] | React.ReactNode
} 


function ItemGrid({children}: ItemGridProps) {

    return (
        <div className="item-grid">
            {children}
        </div>
    )
}

export default ItemGrid
