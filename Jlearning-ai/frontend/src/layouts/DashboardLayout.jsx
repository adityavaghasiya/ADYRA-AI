import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, BookOpen, School, GraduationCap, Languages, Code2, Repeat2, Bot, ChartNoAxesCombined, Settings, Bell, Search, Menu, X, User } from 'lucide-react'
import { useApp } from '../context/AppContext'

const links = [
  ['Dashboard','/app',LayoutDashboard],['My Learning','/app/learning',BookOpen],['School Education','/app/school',School],['College Education','/app/college',GraduationCap],['Communication','/app/communication',Languages],['Programming','/app/programming',Code2],['Online Compiler','/app/compiler',Repeat2],['AI Translator','/app/translator',Languages],['AI Assistant','/app/assistant',Bot],['My Progress','/app/progress',ChartNoAxesCombined],['Settings','/app/settings',Settings]
]

export default function DashboardLayout() {
  const [open,setOpen]=useState(false)
  const [collapsed,setCollapsed]=useState(false)
  const {user}=useApp()
  const navigate=useNavigate()
  return <div className={`dashboard-shell ${collapsed?'sidebar-collapsed':''}`}>
    <aside className={`sidebar ${open?'open':''}`}>
      <div className="sidebar-brand"><div className="brand-mark">J</div><b>Jlearning <span>AI</span></b><button className="icon-btn close-sidebar" onClick={()=>setOpen(false)}><X size={18}/></button></div>
      <nav>{links.map(([label,to,Icon])=><NavLink key={to} to={to} end={to===' /app'?false:undefined} onClick={()=>setOpen(false)}><Icon size={18}/><span>{label}</span></NavLink>)}</nav>
      <button className="sidebar-profile" onClick={()=>navigate('/app/profile')}><div className="avatar">{user?.name?.[0]||'A'}</div><div><b>{user?.name||'Alex Morgan'}</b><small>{user?.category||'Learner'}</small></div></button>
    </aside>
    {open&&<button className="sidebar-overlay" aria-label="Close menu" onClick={()=>setOpen(false)}/>} 
    <main className="dashboard-main">
      <header className="topbar"><button className="icon-btn menu-btn" onClick={()=>setOpen(true)}><Menu size={20}/></button><div className="search"><Search size={17}/><input placeholder="Search courses, topics, resources..."/></div><div className="top-actions"><button className="icon-btn" aria-label="Collapse sidebar" onClick={()=>setCollapsed(!collapsed)}><Menu size={18}/></button><button className="icon-btn notification"><Bell size={18}/><i/></button><button className="top-avatar" onClick={()=>navigate('/app/profile')}><User size={17}/></button></div></header>
      <div className="page-content"><Outlet/></div>
    </main>
  </div>
}
