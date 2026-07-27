import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import "usebeauty/dist/styles.css";
import "./styles/usebeauty/index.scss";
import './styles/index.scss'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
