import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/arvo/latin-400.css'
import '@fontsource/indie-flower/latin-400.css'
import App from './App'
import './styles.css'
import './theme.css'

createRoot(document.getElementById('root')!).render(<StrictMode><App/></StrictMode>)
