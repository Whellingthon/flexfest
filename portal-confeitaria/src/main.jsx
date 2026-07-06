import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx' // O IMPORT CORRETO É O APP
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App /> {/* RENDERIZAMOS O APP, POIS ELE CONTÉM AS ROTAS */}
  </React.StrictMode>,
)