import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { LowercaseRedirect } from './components/LowercaseRedirect.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LowercaseRedirect>
      <App />
    </LowercaseRedirect>
  </StrictMode>,
)
