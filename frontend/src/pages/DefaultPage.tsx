import NavBar from "@/components/navbar/NavBar"
import Footer from "@/components/footer/Footer"

import React from "react"


interface DefaultPageProps {
    page: React.ReactNode
    use_nav?: boolean
}


function DefaultPage({ page, use_nav=true }: DefaultPageProps) {
    return (
        <>
            {use_nav && <NavBar />}
            {page}
            <Footer />
        </>
    )
}

export default DefaultPage
