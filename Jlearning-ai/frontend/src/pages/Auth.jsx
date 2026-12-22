import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Eye, EyeOff, ArrowRight, Check } from 'lucide-react'
import { useApp } from '../context/AppContext'

export function Login() {
  const [show,setShow]=useState(false)
  const [error,setError]=useState('')
  const [loading,setLoading]=useState(false)
  const {login}=useApp()
  const navigate=useNavigate()
  const submit=async event=>{
    event.preventDefault()
    setError('')
    setLoading(true)
    const form=new FormData(event.currentTarget)
    try {
      await login({ email:String(form.get('email')).trim(), password:String(form.get('password')) })
      navigate('/app')
    } catch (requestError) {
      setError(requestError.message)
    } finally { setLoading(false) }
  }
  return <AuthShell title="Welcome back" subtitle="Continue your learning journey"><form onSubmit={submit}><label>Email address</label><input name="email" required type="email" defaultValue="alex@jlearning.ai"/><label>Password</label><div className="password"><input name="password" required type={show?'text':'password'} defaultValue="demo1234"/><button type="button" onClick={()=>setShow(!show)}>{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></div>{error&&<p className="auth-error">{error}</p>}<div className="form-row"><label className="check"><input type="checkbox"/> Remember me</label><a>Forgot password?</a></div><button className="primary full" disabled={loading}>{loading?'Signing in...':'Sign in'} <ArrowRight size={17}/></button></form><p className="auth-switch">New to Jlearning AI? <Link to="/register">Create an account</Link></p></AuthShell>
}

export function Register(){
  const [error,setError]=useState('')
  const [loading,setLoading]=useState(false)
  const {register}=useApp()
  const navigate=useNavigate()
  const submit=async event=>{
    event.preventDefault()
    setError('')
    setLoading(true)
    const form=new FormData(event.currentTarget)
    try {
      const password=String(form.get('password'))
      await register({ name:String(form.get('name')).trim(), email:String(form.get('email')).trim(), password })
      navigate('/onboarding')
    } catch (requestError) {
      setError(requestError.message)
    } finally { setLoading(false) }
  }
  return <AuthShell title="Create your account" subtitle="Start learning with a plan made for you"><form onSubmit={submit}><label>Full name</label><input name="name" required placeholder="Enter your name"/><label>Email address</label><input name="email" required type="email" placeholder="you@example.com"/><label>Password</label><input name="password" required type="password" minLength={6} placeholder="Minimum 6 characters"/><label className="check"><input required type="checkbox"/> I agree to the Terms and Privacy Policy</label>{error&&<p className="auth-error">{error}</p>}<button className="primary full" disabled={loading}>{loading?'Creating account...':'Create account'} <ArrowRight size={17}/></button></form><p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p></AuthShell>
}

export function Onboarding(){
  const [step,setStep]=useState(1)
  const [category,setCategory]=useState('Working Professional')
  const [interests,setInterests]=useState(['Python','Web Development'])
  const [name,setName]=useState('Alex Morgan')
  const [age,setAge]=useState(24)
  const [language,setLanguage]=useState('English')
  const {updateUser}=useApp()
  const navigate=useNavigate()
  const options=['School Student','College / University Student','Graduate / Job Seeker','Working Professional','General Learner']
  const finish=async()=>{
    await updateUser({name,category,age:Number(age),language,interests})
    navigate('/app')
  }
  return <div className="onboarding"><div className="onboard-card"><div className="brand-lockup"><div className="brand-mark">J</div><b>Jlearning <span>AI</span></b></div><div className="step-line"><i style={{width:`${step*50}%`}}/></div>{step===1?<><p className="eyebrow">STEP 1 OF 2</p><h1>Who are you learning as?</h1><p className="muted">We'll personalize courses and recommendations for you.</p><div className="category-grid">{options.map(x=><button key={x} className={category===x?'selected':''} onClick={()=>setCategory(x)}>{category===x&&<Check size={16}/>} {x}</button>)}</div><button className="primary onboard-next" onClick={()=>setStep(2)}>Continue <ArrowRight size={17}/></button></>:<><p className="eyebrow">STEP 2 OF 2</p><h1>Tell us about your goals</h1><div className="onboard-form"><label>Name<input value={name} onChange={event=>setName(event.target.value)}/></label><label>Age<input type="number" value={age} onChange={event=>setAge(event.target.value)}/></label><label>Preferred language<select value={language} onChange={event=>setLanguage(event.target.value)}><option>English</option><option>Hindi</option><option>Gujarati</option></select></label><div className="interest-box"><label>Learning interests</label>{['Python','Web Development','Data Structures','English','Mathematics','AI & ML'].map(x=><button type="button" key={x} onClick={()=>setInterests(i=>i.includes(x)?i.filter(v=>v!==x):[...i,x])} className={interests.includes(x)?'selected':''}>{x}</button>)}</div></div><button className="primary onboard-next" onClick={finish}>Go to dashboard <ArrowRight size={17}/></button></>}</div></div>
}

function AuthShell({title,subtitle,children}){
  return <div className="auth-page"><div className="auth-art" aria-hidden="true"/><div className="auth-form"><div className="auth-card"><Link to="/" className="auth-logo" aria-label="Jlearning AI home"><div className="brand-mark">J</div><span>Jlearning <b>AI</b></span></Link><h1>{title}</h1><p>{subtitle}</p><div className="auth-social"><button type="button"><span className="google-mark">G</span> Continue with Google</button><button type="button"><span className="facebook-mark">f</span> Continue with Facebook</button></div><div className="auth-divider"><span>or</span></div>{children}</div></div></div>
}
