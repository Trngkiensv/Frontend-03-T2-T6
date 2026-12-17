import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { CartProvider } from './context/CartContext'
import { AuthProvider } from './context/AuthContext'
import { CompareProvider } from './context/CompareContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
      <CartProvider>
        <CompareProvider>
        <App />
        </CompareProvider>
      </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
