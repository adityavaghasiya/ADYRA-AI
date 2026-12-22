import { useMemo, useState } from 'react'
import { Search, BookOpen, ExternalLink, Play, Clock3, Bookmark, ChevronRight, GraduationCap, Atom, Languages, Landmark, Cpu, TreePine, Calculator, BrainCircuit } from 'lucide-react'

const standards=['Standard 1–5','Standard 6–8','Standard 9–10','Standard 11–12']

const subjects=[
 {name:'Mathematics',icon:Calculator,color:'#7667ed',standards:['Standard 1–5','Standard 6–8','Standard 9–10','Standard 11–12'],topics:['Numbers & Place Value','Fractions & Decimals','Algebra','Geometry','Mensuration','Statistics','Trigonometry','Calculus'],theory:'Mathematics develops logical thinking through numbers, patterns, shapes, measurement and data. Begin with concepts, understand formulas through examples, then solve progressively harder problems.',reference:'https://www.w3schools.com/math/'},
 {name:'Science',icon:Atom,color:'#38a87d',standards:['Standard 1–5','Standard 6–8','Standard 9–10','Standard 11–12'],topics:['Living & Non-living','Matter','Motion','Light & Sound','Electricity','Acids & Bases','Life Processes','Organic Chemistry','Physics','Biology'],theory:'Science explains natural phenomena through observation, measurement and experimentation. Use the scientific method: observe, question, hypothesize, test and conclude.',reference:'https://www.khanacademy.org/science'},
 {name:'English',icon:Languages,color:'#ec7b54',standards:['Standard 1–5','Standard 6–8','Standard 9–10','Standard 11–12'],topics:['Alphabet & Reading','Grammar','Vocabulary','Writing','Poetry','Comprehension','Literature','Speech & Debate'],theory:'English learning builds listening, speaking, reading and writing skills. Strong grammar, rich vocabulary and regular reading improve accuracy and confidence.',reference:'https://www.grammarly.com/blog/'},
 {name:'Social Science',icon:Landmark,color:'#b89a55',standards:['Standard 1–5','Standard 6–8','Standard 9–10','Standard 11–12'],topics:['Community & Family','Maps','History','Geography','Civics','Economics','Indian Constitution','World History'],theory:'Social Science explores society, history, geography, government and economics. Study events through causes and consequences, and use maps and timelines for context.',reference:'https://www.ncert.nic.in/textbook.php'},
 {name:'Hindi',icon:Languages,color:'#d46c82',standards:['Standard 1–5','Standard 6–8','Standard 9–10','Standard 11–12'],topics:['Varnmala','Words & Sentences','Grammar','Writing','Hindi Literature','Comprehension','Poetry','Essay Writing'],theory:'Hindi language learning improves reading, writing, grammar and expression. Practice vocabulary, sentence construction and comprehension in everyday contexts.',reference:'https://ncert.nic.in/textbook.php'},
 {name:'Computer Science',icon:Cpu,color:'#3978f6',standards:['Standard 1–5','Standard 6–8','Standard 9–10','Standard 11–12'],topics:['Computer Basics','Parts of a Computer','Internet Safety','Typing','Scratch','HTML','Python','JavaScript','Databases','Networking'],theory:'Computer Science teaches computation, digital systems and problem solving. Learn concepts visually, write small programs and test ideas in a compiler or browser.',reference:'https://www.w3schools.com/'},
 {name:'EVS / General Knowledge',icon:TreePine,color:'#56a67a',standards:['Standard 1–5','Standard 6–8'],topics:['My Family','Plants & Animals','Seasons','Environment','Health & Hygiene','Food','Transport','Current Affairs'],theory:'Environmental Studies connects learners with nature, society and daily life. Observe surroundings, understand relationships and develop responsible habits.',reference:'https://www.ncert.nic.in/textbook.php'},
 {name:'Sanskrit',icon:BrainCircuit,color:'#9a73be',standards:['Standard 6–8','Standard 9–10','Standard 11–12'],topics:['Basic Script','Vocabulary','Sandhi','Grammar','Translation','Shlokas','Literature','Composition'],theory:'Sanskrit study builds reading discipline and understanding of classical roots, grammar and literature. Learn script, common word forms and sentence patterns systematically.',reference:'https://sanskritdocuments.org/'},
]

function theoryUrl(name){
 const query=encodeURIComponent(`${name} textbook students learning topics`)
 return `https://books.google.com/books?q=${query}`
}

export default function SchoolEducation(){
 const [standard,setStandard]=useState('Standard 9–10')
 const [query,setQuery]=useState('')
 const [selected,setSelected]=useState(subjects[0])
 const [selectedTopic,setSelectedTopic]=useState(subjects[0].topics[0])

 const visible=useMemo(()=>subjects.filter(subject=>subject.standards.includes(standard)&&(`${subject.name} ${subject.topics.join(' ')}`.toLowerCase().includes(query.toLowerCase()))),[standard,query])

 const openSubject=(subject)=>{
  setSelected(subject)
  setSelectedTopic(subject.topics[0])
 }

 const SelectedIcon=selected.icon

 return <>
  <div className="school-heading"><div><p className="eyebrow">STANDARD 1–12</p><h1>School Education</h1><p>Explore subjects, theory, practice and trusted learning books.</p></div><div className="school-search"><Search size={17}/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search subjects or topics..."/></div></div>

  <div className="school-tabs">{standards.map(item=><button key={item} className={standard===item?'active':''} onClick={()=>setStandard(item)}>{item}</button>)}</div>

  <div className="school-layout">
   <section className="school-subjects"><div className="school-section-title"><div><small>SUBJECT LIBRARY</small><h2>{standard}</h2></div><span>{visible.length} subjects</span></div><div className="school-grid">{visible.map(subject=>{const Icon=subject.icon;return <article className={`school-card ${selected.name===subject.name?'selected':''}`} key={subject.name} onClick={()=>openSubject(subject)}><div className="school-icon" style={{background:subject.color}}><Icon size={20}/></div><div><small>{subject.topics.length} learning areas</small><h3>{subject.name}</h3><p>{subject.topics.slice(0,3).join(' • ')}</p></div><button aria-label={`Open ${subject.name}`} onClick={(event)=>{event.stopPropagation();openSubject(subject)}}><ChevronRight size={17}/></button></article>})}</div></section>

   <aside className="school-theory"><div className="theory-cover" style={{background:`linear-gradient(135deg,${selected.color}bb,#171a21)`}}><div className="theory-orbit"><SelectedIcon size={34}/></div><small>THEORY & NOTES</small><h2>{selected.name}</h2></div><div className="topic-picker"><small>CHAPTERS</small><div>{selected.topics.map(topic=><button key={topic} className={selectedTopic===topic?'active':''} onClick={()=>setSelectedTopic(topic)}>{topic}</button>)}</div></div><section className="theory-note"><small>CURRENT TOPIC</small><h3>{selectedTopic}</h3><p>{selected.theory}</p><div className="theory-actions"><a href={selected.reference} target="_blank" rel="noreferrer"><ExternalLink size={15}/> Open reference</a><a href={theoryUrl(`${selected.name} ${selectedTopic}`)} target="_blank" rel="noreferrer"><BookOpen size={15}/> Find books</a></div></section><button className="theory-start"><Play size={16} fill="currentColor"/> Start topic <ArrowRightFallback /></button></aside>
  </div>
 </>
}

function ArrowRightFallback(){return <ChevronRight size={16}/>}
