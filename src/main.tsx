import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { setUpInstall } from './utils/install'
import './styles/global.css'

setUpInstall()

createRoot(document.getElementById('root')!).render(<App />)
