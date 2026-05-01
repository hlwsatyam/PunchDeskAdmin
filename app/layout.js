import './globals.css'
import { Toaster } from 'sonner'

export const metadata = {
  title: 'PunchDesk - Field Team Management SaaS',
  description: 'Multi-tenant SaaS for field employee tracking, HRMS, and visit management',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <head>
        <script dangerouslySetInnerHTML={{__html:'window.addEventListener("error",function(e){if(e.error instanceof DOMException&&e.error.name==="DataCloneError"&&e.message&&e.message.includes("PerformanceServerTiming")){e.stopImmediatePropagation();e.preventDefault()}},true);'}} />
      </head>
      <body className="bg-black text-white antialiased">
        {children}
        <Toaster theme="dark" position="top-right" toastOptions={{ style: { background: 'rgba(20,20,20,0.9)', border: '1px solid rgba(255,214,0,0.3)', color: '#fff' } }} />
      </body>
    </html>
  )
}
