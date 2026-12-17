import Header from "@/components/header/Header"
import NavBar from "@/components/navbar/NavBar"
import Footer from "@/components/footer/Footer"

import React from "react"


interface DefaultPageProps {
    page: React.ReactNode
    use_nav?: boolean
    use_header?: boolean
}


function DefaultPage({ page, use_nav=true, use_header=true}: DefaultPageProps) {
    return (
        <>
            {use_header && <Header />}
            {use_nav && <NavBar />}
            {page}
            <Footer />
        </>
    )
}

export default DefaultPage
