import { inject } from '@vercel/analytics'
import { createRoot } from 'react-dom/client'
import '@fontsource/vazirmatn/arabic-400.css'
import '@fontsource/vazirmatn/arabic-700.css'
import '@fontsource/vazirmatn/latin-400.css'
import '@fontsource/vazirmatn/latin-700.css'
import '@fontsource/noto-kufi-arabic/arabic-800.css'
import Suggest from './Suggest.jsx'
import './style.css'
inject()

createRoot(document.getElementById('root')).render(<Suggest />)
