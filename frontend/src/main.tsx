import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router'

import HomePage from '@/pages/Home'
import CasesPage from '@/pages/Cases'
import OpenCasePage from '@/pages/Case'
import DowngradePage from '@/pages/Downgrade'
import AboutPage from '@/pages/About'
import FAQPage from '@/pages/FAQ'

import '@/styles/index.css'


createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <BrowserRouter>
            <Routes>

                {/* site pages */}
                <Route path='/' element={ <HomePage /> }/>
                <Route path='/case' element={ <CasesPage /> }/>
                <Route path='/case/:name' element={ <OpenCasePage /> }/>
                <Route path='/downgrade' element={ <DowngradePage /> }/>
                <Route path='/credits' element={ <h1>Кретиды</h1> }/>
                <Route path='/faq' element={ <FAQPage /> }/>
                <Route path='/about' element={ <AboutPage /> }/>

                {/* user pages */}
                <Route path='/inventory' element={ <h1>Inventory</h1> }/>

                {/* user pages */}
                <Route path='*' element={ <h1>404 Page not found</h1> }/>

            </Routes>
        </BrowserRouter>
    </StrictMode>,
)
