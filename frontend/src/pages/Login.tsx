import { useProfile } from '@/components/helpers/useProfile';
import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';


function LoginForm() {
    const [steamUrl, setSteamUrl] = useState('');
    const [isChecked, setIsChecked] = useState(false);

    const navigate = useNavigate();
    let {logged, login} = useProfile();

    if (logged) return <Navigate to='/' />

    async function onEnter(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!steamUrl.length) return alert('Введите ссылка на Steam аккаунт!');
        if (!isChecked) return alert('Подтвердите пользовательское соглашение!');

        let ok = await login(steamUrl);
        
        if (!ok) return;
        navigate('/')
    }

    return (
        <div style={{ width: '400px', margin: '20px auto' }}>
            <form onSubmit={onEnter} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    <label htmlFor="url">Steam URL:</label>
                    <input
                        id="url"
                        type="text"
                        value={steamUrl}
                        placeholder='https://steamcommunity.com/id/{user-name}/'
                        onChange={(e) => setSteamUrl(e.target.value)}
                        style={{ padding: '8px', fontSize: '16px' }}
                    />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                        id="myCheckbox"
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => setIsChecked(e.target.checked)}
                        style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                    />
                    <label htmlFor="myCheckbox" style={{ cursor: 'pointer' }}>
                        <Link style={{color: 'var(--accent-21-clr)'}} to="https://www.youtube.com/watch?v=PkT0PJwy8mI">Пользовательское соглашение</Link>
                    </label>
                </div>

                <button 
                    type="submit" 
                    className="cta-btn"
                    style={{fontWeight: 800, fontSize: 32, marginTop: '40px'}}
                >
                    Войти
                </button>
            </form>
        </div>
    );
}


function LoginPage() {
    return (
        <main>
            <h1 className="center-text">Зайти в стим</h1>
            <div id='login-wrapper'>
                <LoginForm />
                <Link className='footer__navlink' to='https://steamcommunity.com/search/users/' target='_blank'>Найти себя</Link>
            </div>
        </main>
    )
}

export default LoginPage
