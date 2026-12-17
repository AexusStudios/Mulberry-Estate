import { lazy, Suspense } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import './App.css'

const AdminPanel = lazy(() => import('./pages/AdminPanel'))

export default function App() {
  if (window.location.pathname.replace(/\/+$/, '') === '/admin') {
    return (
      <Suspense fallback={<div className="admin-loading" role="status">Loading admin panel...</div>}>
        <AdminPanel />
      </Suspense>
    )
  }

  return (
    <>
      <Navbar />
      <Home />
      <Footer />
    </>
  )
}
