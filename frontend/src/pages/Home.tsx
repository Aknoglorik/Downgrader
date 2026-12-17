import { NavLink } from "react-router"


function HomePage() {
    return (
        <main>
            <div id="home-page-container">
                <title>Домой уолтер</title>
                <div id="wrapper_video">
                    <img src="bgv2.webp" id="background_video"/>
                    <div id="wrapper_video__content">
                        <NavLink to="/case" id="big_btn">Въебать все</NavLink>
                    </div>
                </div>
                <div className="y-spacer"></div>
            </div>
        </main>
    )
}

export default HomePage
