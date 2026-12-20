import { useProfile } from '@/components/helpers/useProfile';
import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';


function LoginForm() {
    const [steamUrl, setSteamUrl] = useState('');
    const navigate = useNavigate();
    let {logged, login} = useProfile();

    if (logged) return <Navigate to='/' />

    async function onEnter(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!steamUrl.length) return alert('Введите ссылка на Steam аккаунт!');

        let ok = await login(steamUrl);
        
        if (!ok) return;
        navigate('/')
    }

    return (
        <div style={{ maxWidth: '350px', margin: '20px auto' }}>
            <form onSubmit={onEnter} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    <label htmlFor="url">Steam URL:</label>
                    <input
                        id="url"
                        type="text"
                        value={steamUrl}
                        onChange={(e) => setSteamUrl(e.target.value)}
                        style={{ padding: '8px', fontSize: '16px' }}
                    />
                </div>

                <button 
                    type="submit" 
                    className="cta-btn"
                    style={{fontWeight: 800, fontSize: 32, marginTop: '40px'}}
                >
                    Попросить
                </button>
            </form>
        </div>
    );
}


function LoginPage() {
    return (
        <main>
            <h1 className="center-text">Зайти в стим</h1>
            <Link className='cta-btn' to='https://steamcommunity.com/search/users/' target='_blank'>Найти себя</Link>
            <LoginForm />
        </main>
    )
}

export default LoginPage
