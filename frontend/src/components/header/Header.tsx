import React, { useState } from 'react';
import { NavLink } from 'react-router';
import NavBar from '../navbar/NavBar';
import SteamIcon from './steam.svg?react'

import './header.css'


function Header() {
    let [logged, setLogged] = useState<boolean>(true);

    function onBtnClicked(_: React.MouseEvent<HTMLButtonElement>) {
        setLogged(false);
    }

    const active_link_class = "nav__link-active";
    const default_link_class = "nav__link";

    return (
        <header>
            <NavLink to='/' className={default_link_class}>
                LOGO
            </NavLink>

            <NavBar active={active_link_class} default_={default_link_class} />

            {
                logged?
                <button className="cta-btn" onClick={onBtnClicked}>
                    <span>Войти через стим   </span>
                    <SteamIcon id="steam-logo" width="20" height="20"/>
                </button> :
                <NavLink to='/inventory' className={ ({isActive}) => isActive? active_link_class : default_link_class }>
                    Инвентарь
                </NavLink>
            }

        </header>
    )
}

export default Header
