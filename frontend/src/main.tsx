import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router'

import App from './App.tsx'

import './styles/index.css'


createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <BrowserRouter>
            <Routes>

                {/* site pages */}
                <Route path='/' element={ <App /> }/>
                <Route path='/case' element={ <h1>case</h1> }/>
                <Route path='/case/:name' element={ <h1>case int</h1> }/>
                <Route path='/downgrade' element={ <h1>down</h1> }/>
                <Route path='/credits' element={ <h1>cred</h1> }/>
                <Route path='/faq' element={ <h1>faq</h1> }/>
                <Route path='/about' element={ <h1>Abt</h1> }/>

                {/* user pages */}
                <Route path='/inventory' element={ <h1>Inventory</h1> }/>

                {/* user pages */}
                <Route path='*' element={ <h1>404 Page not found</h1> }/>

            </Routes>
        </BrowserRouter>
    </StrictMode>,
)
