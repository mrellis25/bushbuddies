import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/inter'
import '@fontsource/oswald/500.css'
import '@fontsource/oswald/600.css'
import './styles.css'
import { applyTheme } from './theme'
import App from './App'

applyTheme()
createRoot(document.getElementById('root')).render(<BrowserRouter><App /></BrowserRouter>)
