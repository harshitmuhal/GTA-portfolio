import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/barlow-condensed/latin-700.css'
import '@fontsource/barlow-condensed/latin-800.css'
import '@fontsource-variable/dm-sans'
import '@fontsource/space-mono/latin-400.css'
import '@fontsource/space-mono/latin-700.css'
import './styles.css'

const PhoenixStudy = React.lazy(() => import('./components/PhoenixStudy'))
const isPhoenixStudy = window.location.pathname.replace(/\/+$/, '') === '/animations/phoenix'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {isPhoenixStudy
      ? <React.Suspense fallback={<div className="phx-loading">Preparing the design study...</div>}><PhoenixStudy /></React.Suspense>
      : <App />}
  </React.StrictMode>,
)
