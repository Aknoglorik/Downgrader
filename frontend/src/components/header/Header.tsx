import React from 'react';
import { useProfile } from '../helpers/useProfile';
import { NavLink } from 'react-router';
import NavBar from '../navbar/NavBar';
import SteamIcon from './steam.svg?react'

import './header.css'


function Header() {
    let {logged, setLogged, setUserId, balance} = useProfile();

    function onBtnClicked(_: React.MouseEvent<HTMLButtonElement>) {
        setUserId(1)
        setLogged(true);
    }

    function onExit(_: React.MouseEvent<HTMLButtonElement>) {
        setUserId(null)
        setLogged(false);
    }

    const active_link_class = "nav__link-active";
    const default_link_class = "nav__link";

    return (
        <header>
            <NavLink to='/' className={default_link_class}>
                <img src='/logo.png' className='logo'/>
            </NavLink>

            <NavBar active={active_link_class} default_={default_link_class} />

            {
                !logged
                    ? <button className="cta-btn" onClick={onBtnClicked}>
                            <span>Войти через стим   </span>
                            <SteamIcon id="steam-logo" width="20" height="20"/>
                        </button>
                    : <div className='right-side-wrapper'>
                        <NavLink to='/inventory'>
                            <img className='ava' src='/default_image.webp' />
                        </NavLink>
                        <NavLink to='/credit' className={default_link_class}>
                            <span>{balance}₽</span>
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
