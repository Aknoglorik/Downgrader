import { NavLink } from "react-router"

import CaseIcon from './case.svg?react'
import DowngradeIcon from './downgrade.svg?react'

import './navbar.css'


interface NavBarProps {
    active: string
    default_: string
}


function NavBar({active, default_}: NavBarProps) {
    return (
        <nav>
            <NavLink to='/case' className={ ({isActive}) => isActive? active : default_ }>
                <CaseIcon className="mode-icon" width="36" height="36" />
            </NavLink>
            <NavLink to='/downgrade' className={ ({isActive}) => isActive? active : default_ }>
                <DowngradeIcon className="mode-icon" width="36" height="36"/>
            </NavLink>
        </nav>
    )
}

export default NavBar