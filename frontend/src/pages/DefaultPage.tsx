import Header from "@/components/header/Header"
import Footer from "@/components/footer/Footer"

import React from "react"
import ScrollToTop from "@/components/helpers/ScrollToTop"
import { ProfileProvider } from "@/components/helpers/useProfile"
import { NikitaModal } from "@/components/nikita/NikitaModal"


interface DefaultPageProps {
    page: React.ReactNode
    use_header?: boolean
}


function DefaultPage({page, use_header=true}: DefaultPageProps) {
    return (
        <ProfileProvider>
            <ScrollToTop />
            {use_header && <Header />}
            {page}
            <NikitaModal />
            <Footer />

        </ProfileProvider>
    )
}

export default DefaultPage
