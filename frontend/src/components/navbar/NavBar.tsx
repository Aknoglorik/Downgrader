import { NavLink } from "react-router"


function NavBar() {
    const active_link_class = "";
    const default_link_class = "";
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
                        Кейсики
                    </NavLink>
                </li>
                
                <li>
                    <NavLink to='/downgrade' className={ ({isActive}) => isActive? active_link_class : default_link_class }>
                        Крутка
                    </NavLink>
                </li>

                <li>
                    <NavLink to='/login' className={ ({isActive}) => isActive? active_link_class : default_link_class }>
                        Войти через стим
                    </NavLink>
                </li>

            </ul>

        </nav>
    )
}

export default NavBar