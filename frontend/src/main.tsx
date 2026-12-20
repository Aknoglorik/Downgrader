import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router'

import DefaultPage from '@/pages/DefaultPage'

import HomePage from '@/pages/Home'
import CasesPage from '@/pages/Cases'
import OpenCasePage from '@/pages/Case'
import DowngradePage from '@/pages/Downgrade'
import AboutPage from '@/pages/About'
import FAQPage from '@/pages/FAQ'
import InventoryPage from '@/pages/Inventory'
import CreditPage from '@/pages/Credit'
import LoginPage from '@/pages/Login'

import '@/styles/variables.css'
import '@/styles/index.css'
import '@/assets/fonts/stylesheet.css'
import { NikitaProvider } from './components/helpers/useNikita'


createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <NikitaProvider>
            <BrowserRouter>
                <Routes>

                    {/* site pages */}
                    <Route path='/' element={ <DefaultPage page={ <HomePage /> } /> }/>
                    <Route path='/case' element={ <DefaultPage page={ <CasesPage /> } /> }/>
                    <Route path='/case/:name' element={ <DefaultPage page={ <OpenCasePage /> } /> }/>
                    <Route path='/downgrade' element={ <DefaultPage page={ <DowngradePage /> } /> }/>
                    <Route path='/credit' element={ <DefaultPage page={ <CreditPage /> } /> }/>
                    <Route path='/faq' element={ <DefaultPage page={ <FAQPage /> } /> }/>
                    <Route path='/about' element={ <DefaultPage page={ <AboutPage /> } /> }/>

                    {/* user pages */}
                    <Route path='/login' element={ <DefaultPage page={ <LoginPage /> } /> }/>
                    <Route path='/inventory' element={ <DefaultPage page={ <InventoryPage /> } /> }/>

                    {/* user pages */}
                    <Route path='*' element={ <h1>404 Page not found</h1> }/>

                </Routes>
            </BrowserRouter>
        </NikitaProvider>
    </StrictMode>,
)
