import { useNavigate } from 'react-router-dom'
import { BookOpen, CheckCircle2, Clock3, Target, Flame, CalendarDays, ArrowRight } from 'lucide-react'
import { BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer } from 'recharts'
import DashboardCard from '../components/DashboardCard'
import CourseCard from '../components/CourseCard'
import ChartCard from '../components/ChartCard'
import ProgressBar from '../components/ProgressBar'
import { courses,recommendations } from '../data/courses'
import { useApp } from '../context/AppContext'

export default function Dashboard(){
 const {user}=useApp()
 const navigate=useNavigate()
 const weekly=[{d:'Mon',v:72},{d:'Tue',v:90},{d:'Wed',v:64},{d:'Thu',v:85},{d:'Fri',v:55},{d:'Sat',v:96},{d:'Sun',v:78}]
 return <>
  <div className="welcome-row"><div><p className="eyebrow">MONDAY, 7 DECEMBER</p><h1>Good Morning, {user?.name?.split(' ')[0]||'Alex'}.</h1><p>Continue your learning journey.</p></div><button className="primary" onClick={()=>navigate('/app/learning')}>Practice now <ArrowRight size={16}/></button></div>
  <div className="stats-grid"><DashboardCard title="Total Learning Hours" value="46.5h" detail="+6.2h this month" icon={Clock3} color="purple"/><DashboardCard title="Completed Courses" value="5" detail="42% overall" icon={CheckCircle2} color="green"/><DashboardCard title="Practice Score" value="84%" detail="↑ 8% improvement" icon={Target} color="blue"/><DashboardCard title="Current Streak" value="12 days" detail="Personal best: 18" icon={Flame} color="orange"/></div>
  <div className="dashboard-grid"><ChartCard title="Continue Learning" action="View all" className="continue-panel"><div className="continue-list">{courses.slice(0,3).map(c=><CourseCard key={c.id} course={c}/>)}</div></ChartCard><ChartCard title="Daily Learning Goal" action="Edit"><div className="goal-ring"><div className="goal-circle"><b>68%</b><small>41 of 60 min</small></div></div><div className="goal-footer"><span><CheckCircle2 size={16}/> 3 of 4 tasks</span><b>Keep going</b></div></ChartCard></div>
  <div className="dashboard-grid lower"><ChartCard title="Weekly Study Activity" action="This week"><div className="chart-wrap"><ResponsiveContainer width="100%" height={220}><BarChart data={weekly}><XAxis dataKey="d" axisLine={false} tickLine={false}/><YAxis hide/><Tooltip/><Bar dataKey="v" fill="#7657FF" radius={[5,5,0,0]} barSize={26}/></BarChart></ResponsiveContainer></div></ChartCard><ChartCard title="Skills Progress"><ProgressBar label="Java Programming" value={78}/><ProgressBar label="Data Structures" value={64} color="#3978F6"/><ProgressBar label="English Communication" value={52} color="#71717A"/><ProgressBar label="Python" value={86} color="#22C55E"/></ChartCard></div>
  <div className="dashboard-grid lower"><ChartCard title="Recommended for you" action="View all"><div className="recommend-list">{recommendations.map(r=><CourseCard key={r.title} course={{...r,lessons:20}} compact onClick={()=>navigate('/app/learning')}/>)}</div></ChartCard><ChartCard title="Recent & Upcoming"><div className="test-row"><div className="test-date"><b>09</b><small>DEC</small></div><div><h3>Java & OOP Concepts</h3><p><CalendarDays size={14}/> 10:00 AM • 30 questions</p></div><button onClick={()=>navigate('/app/learning')}>Start</button></div><div className="test-row"><div className="test-date orange"><b>12</b><small>DEC</small></div><div><h3>English Grammar Quiz</h3><p><CalendarDays size={14}/> 4:00 PM • 20 questions</p></div><button onClick={()=>navigate('/app/learning')}>Start</button></div></ChartCard></div>
 </>
}
