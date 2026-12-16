import { NavLink } from "react-router"


function NavBar() {
    const active_link_class = "";
    const default_link_class = "";
    return <nav>
        <NavLink to='/' className={ ({isActive}) => isActive? active_link_class : default_link_class }>
            ДОМОЙ УОЛТЕР
        </NavLink>
    </nav>
}

export default NavBar