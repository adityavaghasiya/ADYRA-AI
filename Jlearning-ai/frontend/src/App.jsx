import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import './saas-theme.css'
import './premium-home.css'
import './environment-glass.css'
import './learning-ui.css'
import './auth-premium.css'
import './auth-centered.css'
import './auth-luxury.css'
import './subject-practice.css'
import './school-education.css'
import './college-education.css'
import './communication-valid.css'
import './mint-glass-fixed.css'
import { AppProvider } from './context/AppContext'
import Home from './pages/Home'
import { Login, Register, Onboarding } from './pages/Auth'
import DashboardLayout from './layouts/DashboardLayout'
import Dashboard from './pages/Dashboard'
import ModulePage from './pages/ModulePage'
import { Compiler, Translator, Assistant } from './pages/Tools'
import Analytics from './pages/Analytics'
import { Profile, Settings } from './pages/Account'
import CollegeEducation from './pages/CollegeEducation'
import SchoolEducation from './pages/SchoolEducation'
import Communication from './pages/Communication'

const schoolItems=[['Mathematics','Algebra & Number Systems','18 lessons','72%'],['Science','Matter, Life & Environment','16 lessons','58%'],['English','Grammar & Writing','16 lessons','72%'],['Social Science','History & Civics','12 lessons','41%']]
const collegeItems=[['DSA','Arrays, Trees & Graphs','24 units','68%'],['Java Programming','OOP & Collections','20 units','74%'],['DBMS','SQL & Normalization','18 units','55%'],['Operating Systems','Processes & Memory','16 units','49%']]
const communicationItems=[['English Grammar','Tenses & Sentence Formation','12 lessons','70%'],['Speaking Practice','Daily & Professional Conversation','10 lessons','62%'],['Vocabulary','Daily words & usage','30 lessons','78%'],['Reading Practice','Articles & Comprehension','8 lessons','46%']] 
const programmingItems=[['Python','Beginner to Advanced','36 lessons','86%'],['JavaScript','Modern Web JavaScript','32 lessons','71%'],['Java','OOP & Backend Basics','30 lessons','68%'],['React.js','Components & State','28 lessons','52%'],['C','Programming Fundamentals','24 lessons','44%'],['C++','STL & Object-Oriented Programming','30 lessons','48%']]

export default function App() {
  return <AppProvider><BrowserRouter><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route path="/onboarding" element={<Onboarding />} />
    <Route path="/app" element={<DashboardLayout />}>
      <Route index element={<Dashboard />} />
      <Route path="learning" element={<ModulePage title="My Learning" subtitle="CONTINUE WHERE YOU LEFT OFF" />} />
      <Route path="school" element={<SchoolEducation />} />
      <Route path="college" element={<CollegeEducation />} />
      <Route path="communication" element={<Communication />} />
      <Route path="programming" element={<ModulePage title="Programming Languages" subtitle="BUILD REAL CODING SKILLS" items={programmingItems} />} />
      <Route path="compiler" element={<Compiler />} />
      <Route path="translator" element={<Translator />} />
      <Route path="assistant" element={<Assistant />} />
      <Route path="progress" element={<Analytics />} />
      <Route path="profile" element={<Profile />} />
      <Route path="settings" element={<Settings />} />
    </Route>
    <Route path="*" element={<Navigate to="/" />} />
  </Routes><ToastContainer position="bottom-right" /></BrowserRouter></AppProvider>
}
