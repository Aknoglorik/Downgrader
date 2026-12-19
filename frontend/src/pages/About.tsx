
function AboutPage() {
    return (
        <main>
            <title>О нас</title>
            <h1>О нас</h1>
            <p>Команда разработчиков</p>
            <table>
                <thead>
                    <tr>
                        <th></th>
                        <th>Cотрудник</th>
                        <th>Должность</th>
                        <th>Почта</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><img className='ava' src="/default_image.webp"/></td>
                        <td>Зверев Алексей</td>
                        <td>Backend</td>
                        <td>example@mail.com</td>
                    </tr>
                    <tr>
                        <td><img className='ava' src="/default_image.webp"/></td>
                        <td>Лукьянов Андрей</td>
                        <td>Frontend</td>
                        <td>example@mail.com</td>
                    </tr>
                    <tr>
                        <td><img className='ava' src="/default_image.webp"/></td>
                        <td>Черашев Илья</td>
                        <td>devops + database</td>
                        <td>example@mail.com</td>
                    </tr>
                    <tr className="subhead"><td colSpan={4}>Особая благодраность</td></tr>
                    <tr>
                        <td><img className='ava' src="/default_image.webp"/></td>
                        <td>Никитка</td>
                        <td>Служба поддержки пользователей</td>
                        <td>example@mail.com</td>
                    </tr>
                    <tr>
                        <td><img className='ava' src="/default_image.webp"/></td>
                        <td>SAHAROKXXL</td>
                        <td>Тестировка</td>
                        <td>example@mail.com</td>
                    </tr>
                    <tr>
                        <td><img className='ava' src="/default_image.webp"/></td>
                        <td>ФИО</td>
                        <td>ДД</td>
                        <td>example@mail.com</td>
                    </tr>
                </tbody>
            </table>
        </main>
    )
}

export default AboutPage
