import { NavLink } from "react-router"


function HomePage() {
    return (
        <main className="main-padding-less">
            <div id="home-page-container">
                <title>Домой уолтер</title>
                <div id="wrapper_video">
                    <img src="bgv2.webp" id="background_video"/>
                    <div id="wrapper_video__content">
                        <NavLink to="/case" id="big_btn" style={{opacity: "75%"}}>Въебать все</NavLink>
                    </div>
                </div>
                <div className="y-spacer">
                    <img className="big-logo" src="/logo.png" />
                    <h2 className='text-upper'>10 дней на рынке</h2>
                    <img className="big-logo" src="/10days.webp" width='500px'/>
                    <h2 className='text-upper'>Лучшие среди конкурентов</h2>
                    <img className="big-logo" src="/we_are_the_best.png" width='300px'/>
                    <h2 className='text-upper'>Проверенные поставщики скинчиков</h2>
                    <img src="/dev.jpeg" className="big-logo" alt="2 Перца" width="00px"/>
                    <h2 className='text-upper'>Крутые режимы</h2>
                    <p>Крутка (Картинка крутки)</p>
                    <p>Даунгрейдер (Кратника дауна и грейдера)</p>
                    <h2 className='text-upper'>Благославлены самим габеном</h2>
                    <img src="/gabe.jpg" className="big-logo" alt="2 Перца" width="400px"/>
                    <p>Фотку одобрения SteamAPI</p>
                    <h2 className='text-upper'>Быстрая поддержка</h2>
                    <img src="/nikita.png" className="big-logo" style={{borderRadius: '100%'}}alt="2 Перца" width="200px"/>
                    <h2 className='text-upper'>Надежная система</h2>
                    <p>Код где вместо токена используется user_id из localStorage</p>

                    <h2 className='text-upper'>Не проеби момент</h2>
                    <NavLink to="/case" id="big_btn">Въеби сейчас</NavLink>

                </div>
            </div>
        </main>
    )
}

export default HomePage
