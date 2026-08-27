import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// react-toastify's stylesheet was never imported, so toasts rendered unstyled.
// It comes first so the overrides at the end of index.css win.
import 'react-toastify/ReactToastify.css'
import './index.css'
import App from './App.tsx'
import { BrowserRouter } from 'react-router-dom'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
