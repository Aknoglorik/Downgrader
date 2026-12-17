import { NavLink } from "react-router"

import CaseIcon from './case.svg?react'
import DowngradeIcon from './downgrade.svg?react'
import SteamIcon from './steam.svg?react'

import './navbar.css'


function NavBar() {
    const active_link_class = "nav__link-active";
    const default_link_class = "nav__link";
    return (
        <nav>
            <ul>

                <li>
                    <NavLink to='/' className={ ({isActive}) => isActive? active_link_class : default_link_class }>
                        LOGO
                    </NavLink>
                </li>
                
                <li>
                    <NavLink to='/case' className={ ({isActive}) => isActive? active_link_class : default_link_class }>
                        <CaseIcon className="mode-icon" width="20" height="20" />
                    </NavLink>
                </li>
                
                <li>
                    <NavLink to='/downgrade' className={ ({isActive}) => isActive? active_link_class : default_link_class }>
                        <DowngradeIcon className="mode-icon" width="20" height="20"/>
                    </NavLink>
                </li>

                <li>
                    <NavLink to='/login' className={ ({isActive}) => isActive? active_link_class : default_link_class }>
                        Войти через стим
                        <SteamIcon className="mode-icon" width="20" height="20"/>
                    </NavLink>
                </li>

            </ul>

        </nav>
    )
}

export default NavBar