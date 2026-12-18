import Header from "@/components/header/Header"
import Footer from "@/components/footer/Footer"

import React from "react"
import ScrollToTop from "@/components/helpers/ScrollToTop"


interface DefaultPageProps {
    page: React.ReactNode
    use_header?: boolean
}


function DefaultPage({page, use_header=true}: DefaultPageProps) {
    return (
        <>
            <ScrollToTop />
            {use_header && <Header />}
            {page}
            <Footer />
        </>
    )
}

export default DefaultPage
