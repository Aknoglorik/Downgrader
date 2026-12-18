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

    return (
        <header>
            Головешка
            <NavBar />
            {
                logged?
                <button onClick={onBtnClicked}>
                    Войти через стим
                    <SteamIcon className="mode-icon" width="20" height="20"/>
                </button> :
                <NavLink to='/inventory'>
                    Инвентарь
                </NavLink>
            }
        </header>
    )
}

export default Header
