import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import InterviewPrepAI from './components/InterviewPrepAI.jsx'
import CorpusBuilder from './components/CorpusBuilder.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/practice" element={<InterviewPrepAI />} />
        <Route path="/admin/corpus" element={<CorpusBuilder />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
