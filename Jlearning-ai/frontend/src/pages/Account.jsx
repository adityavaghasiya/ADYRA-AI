import { useState } from 'react'
import { Camera, User, Moon, Sun, Bell, Shield, Trash2 } from 'lucide-react'
import { useApp } from '../context/AppContext'

export function Profile(){
 const {user}=useApp()
 return <><div className="module-heading"><div><p className="eyebrow">ACCOUNT</p><h1>My Profile</h1></div></div><section className="profile-card"><div className="profile-banner"><div className="profile-avatar">{user?.name?.[0]||'A'}<button><Camera size={15}/></button></div></div><div className="profile-body"><h2>{user?.name||'Alex Morgan'}</h2><p>{user?.category||'Working Professional'} • Learner</p><div className="profile-grid"><div><small>Full name</small><b>{user?.name||'Alex Morgan'}</b></div><div><small>Email address</small><b>{user?.email||'alex@jlearning.ai'}</b></div><div><small>Age</small><b>{user?.age||24}</b></div><div><small>Preferred language</small><b>{user?.language||'English'}</b></div><div><small>Learning interests</small><b>{(user?.interests||['Python','Web Development']).join(', ')}</b></div></div></div></section></>
}

export function Settings(){
 const {theme,setTheme,user,updateUser,logout}=useApp()
 const [active,setActive]=useState('account')
 const [saved,setSaved]=useState(false)
 const [saving,setSaving]=useState(false)
 const [name,setName]=useState(user?.name||'Alex Morgan')
 const [email,setEmail]=useState(user?.email||'alex@jlearning.ai')
 const [notifications,setNotifications]=useState(()=>JSON.parse(localStorage.getItem('jlearning-notifications'))||{reminders:true,results:true,recommendations:true})
 const [privacy,setPrivacy]=useState(()=>JSON.parse(localStorage.getItem('jlearning-privacy'))||{profile:true,activity:true,analytics:false})

 const toggleNotification=(key)=>setNotifications(current=>({...current,[key]:!current[key]}))
 const togglePrivacy=(key)=>setPrivacy(current=>({...current,[key]:!current[key]}))

 const save=async()=>{
  setSaving(true)
  try{
   await updateUser({name:name.trim(),email:email.trim(),interests:user?.interests||[]})
   localStorage.setItem('jlearning-notifications',JSON.stringify(notifications))
   localStorage.setItem('jlearning-privacy',JSON.stringify(privacy))
   setSaved(true)
   setTimeout(()=>setSaved(false),1800)
  }catch(error){alert(error.message||'Could not save settings')}
  finally{setSaving(false)}
 }

 const deleteAccount=()=>{
  if(!window.confirm('Delete this local account? This action cannot be undone.'))return
  localStorage.removeItem('jlearning-user');localStorage.removeItem('jlearning-token');localStorage.removeItem('jlearning-notifications');localStorage.removeItem('jlearning-privacy')
  logout();window.location.href='/login'
 }

 const tabs=[['account','Account',User],['notifications','Notifications',Bell],['privacy','Privacy & security',Shield]]
 return <>
  <div className="module-heading"><div><p className="eyebrow">PREFERENCES</p><h1>Settings</h1></div></div>
  <div className="settings-layout">
   <aside>
    {tabs.map(([key,label,Icon])=><button key={key} className={active===key?'active':''} onClick={()=>setActive(key)}><Icon size={17}/><span>{label}</span></button>)}
   </aside>
   <main>
    {active==='account'&&<><section className="settings-section"><div className="settings-section-head"><div><h2>Appearance</h2><p>Choose how Jlearning AI looks on your device.</p></div></div><div className="theme-options"><button className={theme==='light'?'selected':''} onClick={()=>setTheme('light')}><Sun size={18}/><span><b>Light</b><small>Clean mint interface</small></span></button><button className={theme==='dark'?'selected':''} onClick={()=>setTheme('dark')}><Moon size={18}/><span><b>Dark</b><small>Use a darker workspace</small></span></button></div></section><section className="settings-section"><div className="settings-section-head"><div><h2>Account details</h2><p>Update your personal information.</p></div></div><div className="settings-fields"><label><span>Full name</span><input value={name} onChange={e=>setName(e.target.value)} placeholder="Your full name"/></label><label><span>Email address</span><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label></div></section><section className="settings-section danger-section"><div><h2>Delete account</h2><p>Permanently remove your local account and preferences.</p></div><button onClick={deleteAccount}><Trash2 size={16}/> Delete account</button></section></>}
    {active==='notifications'&&<><section className="settings-section"><div className="settings-section-head"><div><h2>Notifications</h2><p>Choose the updates you want to receive.</p></div></div><div className="settings-toggle-list">{[['reminders','Learning reminders','Daily reminders for lessons and study goals'],['results','Test results','Updates when practice or test results are ready'],['recommendations','Course recommendations','Personalized course and skill suggestions']].map(([key,label,description])=><label className="toggle-row" key={key}><span><b>{label}</b><small>{description}</small></span><input type="checkbox" checked={notifications[key]} onChange={()=>toggleNotification(key)}/><i/></label>)}</div></section></>}
    {active==='privacy'&&<><section className="settings-section"><div className="settings-section-head"><div><h2>Privacy & security</h2><p>Control what information is available across Jlearning AI.</p></div></div><div className="settings-toggle-list">{[['profile','Public learning profile','Allow course and profile details to appear'],['activity','Learning activity','Save progress and recent activity'],['analytics','Anonymous analytics','Help improve Jlearning AI with anonymous usage data']].map(([key,label,description])=><label className="toggle-row" key={key}><span><b>{label}</b><small>{description}</small></span><input type="checkbox" checked={privacy[key]} onChange={()=>togglePrivacy(key)}/><i/></label>)}</div></section></>}
    <div className="settings-actions"><button className="primary save-settings" onClick={save} disabled={saving}>{saved?'Saved successfully':saving?'Saving...':'Save changes'}</button></div>
   </main>
  </div>
 </>
}
