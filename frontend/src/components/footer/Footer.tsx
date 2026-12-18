import { Link, NavLink } from 'react-router'

import './footer.css'


function Footer() {
    return (
        <footer>
            <div>
                <h1>ПРивеееет здороввяяяк</h1>
                <p>
                    <Link to="https://www.youtube.com/watch?v=PkT0PJwy8mI">Пользовательское соглашение</Link>
                </p>
                <p>
                    <NavLink to="/faq">Часто задаваемые вопросы</NavLink>
                </p>
                <p className='text-accent2'>Copyrip 🪦 16.12.2026 – 01.01.2027 localhost:5173</p>
            </div>
        </footer>
    )
}

export default Footer
