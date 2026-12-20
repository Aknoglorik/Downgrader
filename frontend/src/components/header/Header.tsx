import { useProfile } from '../helpers/useProfile';
import { NavLink } from 'react-router';
import NavBar from '../navbar/NavBar';
import SteamIcon from './steam.svg?react'

import './header.css'


function Header() {
    let {logged, balance, name, picture} = useProfile();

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
                        <NavLink to='/credit' className={default_link_class}>
                            <span>{balance}₽</span>
                        </NavLink>
                        <NavLink to='/inventory' className={default_link_class}>
                            <div className='ava-name-wrapper'>
                                <img className='ava' src={picture? picture : '/default_image.webp'} />
                                <span style={{fontSize: 10, textDecoration: 'none'}}>{name}</span>

                            </div>
                        </NavLink>
                    </div>
            }

        </header>
    )
}

export default Header
