import { NavLink } from "react-router"
import DeliveryMen from '@/assets/img/deliverymen.webp'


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
                    <h1 className='text-upper'>DownGrader (лучше логотип)</h1>
                    <p>Мы команда разработчиков проекта Downgrader</p>
                    <p>Наша цель благордная. Мы забираем излишки прогнившего общества. И отдаем наши родненькие ширпотребы</p>
                    <h2 className='text-upper'>10 дней на рынке (картинка 10)</h2>
                    <h2 className='text-upper'>Проверенные поставщики скинчиков</h2>
                    <img src={DeliveryMen} alt="2 Перца" width="400px"/>
                    <h2 className='text-upper'>Крутые режимы</h2>
                    <p>Крутка (Картинка крутки)</p>
                    <p>Даунгрейдер (Кратника дауна и грейдера)</p>
                    <h2 className='text-upper'>Благославлены самим габеном</h2>
                    <p>Фотку одобрения SteamAPI</p>
                    <h2 className='text-upper'>Быстрая поддержка</h2>
                    <p>Никитка</p>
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
