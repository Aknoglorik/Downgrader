import React, { useState } from 'react';
import { NavLink } from 'react-router';
import NavBar from '../navbar/NavBar';
import SteamIcon from './steam.svg?react'

import './header.css'
import { useLocalStorage } from '../helpers/useLocalStorage';


function Header() {
    let [userId, setUserId] = useLocalStorage<number | null>('user_id', null);
    let [logged, setLogged] = useState<boolean>(userId===null);

    function onBtnClicked(_: React.MouseEvent<HTMLButtonElement>) {
        setUserId(1)
        setLogged(false);
    }

    function onExit(_: React.MouseEvent<HTMLButtonElement>) {
        setUserId(null)
        setLogged(true);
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
                logged
                    ? <button className="cta-btn" onClick={onBtnClicked}>
                            <span>Войти через стим   </span>
                            <SteamIcon id="steam-logo" width="20" height="20"/>
                        </button>
                    : <div className='right-side-wrapper'>
                        <NavLink to='/inventory'>
                            <img className='ava' src='/default_image.webp' />
                        </NavLink>
                        <button className="cta-btn" onClick={onExit}>
                            <span>Выйти</span>
                        </button>
                    </div>
            }

        </header>
    )
}

export default Header
