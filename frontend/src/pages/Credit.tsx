import { useProfile } from '@/components/helpers/useProfile';
import React, { useState } from 'react';


function PromoForm() {
    const [amount, setAmount] = useState('');
    const [promoCode, setPromoCode] = useState('');
    let {userId, setBalance} = useProfile()

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        // @ts-ignore
        e.preventDefault();

        const numericAmount = parseFloat(amount);

        if (isNaN(numericAmount) || numericAmount <= 0) {
            alert('Пожалуйста, введите корректную сумму больше нуля.');
            return;
        }

        let response = await fetch('/api/get-money-from-credite/',{
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({"user_id": userId, "amount": numericAmount, "promo_code": promoCode}),
        });

        if (!response.ok) return false;

        let data = await response.json()
        setBalance(data.balance);
    };

    return (
        <div style={{ maxWidth: '350px', margin: '20px auto' }}>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    <label htmlFor="amount">Сумма (₽):</label>
                    <input
                        id="amount"
                        type="number"
                        step="1"
                        min="0"
                        placeholder="Сумма"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        required
                        style={{ padding: '8px', fontSize: '16px' }}
                    />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    <label htmlFor="promo">Промокод (необязательно):</label>
                    <input
                        id="promo"
                        type="text"
                        value={promoCode}
                        // Автоматически переводим буквы в верхний регистр для удобства
                        onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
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


function CreditPage() {
    return (
        <main>
            <h1 className="center-text">Взять в долг</h1>
            {/* <CreditForm /> */}
            <PromoForm />
        </main>
    )
}

export default CreditPage
