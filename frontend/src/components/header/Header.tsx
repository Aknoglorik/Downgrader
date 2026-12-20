import React from 'react';
import { useProfile } from '../helpers/useProfile';
import { NavLink } from 'react-router';
import NavBar from '../navbar/NavBar';
import SteamIcon from './steam.svg?react'

import './header.css'


function Header() {
    let {logged, balance, logout, name} = useProfile();

    function onExit(_: React.MouseEvent<HTMLButtonElement>) {
        logout()
    }
    const active_link_class = "nav__link-active";
    const default_link_class = "nav__link";

    return (
        <header>
            <NavLink to='/' className={default_link_class}>
                <img src='/logo-small.png' className='logo'/>
            </NavLink>

            <NavBar active={active_link_class} default_={default_link_class} />

            {
                !logged
                    ? <NavLink className="cta-btn" to='/login'>
                            <span>Войти через стим   </span>
                            <SteamIcon id="steam-logo" width="20" height="20"/>
                        </NavLink>
                    : <div className='right-side-wrapper'>
                        <NavLink to='/inventory' className={default_link_class}>
                            <div className='ava-name-wrapper'>
                                <img className='ava' src='/default_image.webp' />
                                <span style={{fontSize: 10, textDecoration: 'none'}}>{name}</span>

                            </div>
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
