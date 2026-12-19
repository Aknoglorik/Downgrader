import { Link, NavLink } from 'react-router'

import './footer.css'


function Footer() {
    return (
        <footer>
            <div className='footer__navlink__wraper'>
                <NavLink className='footer__navlink' to="/about">О нас</NavLink>
                <Link className='footer__navlink'to="https://www.youtube.com/watch?v=PkT0PJwy8mI">Пользовательское соглашение</Link>
                <NavLink className='footer__navlink' to="/faq">Часто задаваемые вопросы</NavLink>
            </div>
            <p className='text-accent2'>Copyrip 🪦 16.12.2026 – 01.01.2027 localhost:5173</p>
        </footer>
    )
}

export default Footer
