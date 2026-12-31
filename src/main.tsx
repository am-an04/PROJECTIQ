import './index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'

// Remove credentials retained by earlier releases.
for(const name of ['gemini_api_key','openai_api_key'])localStorage.removeItem(name)
window.addEventListener('storage',event=>{
 if((event.key==='token'||event.key===null)&&location.pathname.startsWith('/dashboard')){
  for(const k of ['gemini_api_key','openai_api_key','activeProjectId'])sessionStorage.removeItem(k)
  window.location.reload()
 }
})
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
