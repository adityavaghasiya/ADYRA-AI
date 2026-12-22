import { useState } from 'react'
import { ArrowRight, BookOpen, Calculator, Code2, Languages, FlaskConical, BrainCircuit, BriefcaseBusiness, Trophy, Clock3 } from 'lucide-react'

const subjects = [
  { title:'Mathematics', meta:'Algebra • Geometry • 12 quizzes', icon:Calculator, color:'#7667ed' },
  { title:'Science', meta:'Physics • Chemistry • 10 quizzes', icon:FlaskConical, color:'#38a87d' },
  { title:'English', meta:'Grammar • Reading • 15 quizzes', icon:Languages, color:'#ec7b54' },
  { title:'Programming', meta:'Python • Java • JavaScript', icon:Code2, color:'#3978f6' },
  { title:'Data Structures', meta:'Arrays • Trees • Graphs', icon:BrainCircuit, color:'#22a07a' },
  { title:'Communication', meta:'Speaking • Interview skills', icon:BriefcaseBusiness, color:'#b86f8d' },
]

const questions = {
  Mathematics:{question:'What is the value of x in 2x + 6 = 14?',answers:['2','4','6','8'],correct:1},
  Science:{question:'Which gas do plants absorb during photosynthesis?',answers:['Oxygen','Nitrogen','Carbon dioxide','Hydrogen'],correct:2},
  English:{question:'Which word is a synonym for “rapid”?',answers:['Slow','Quick','Quiet','Small'],correct:1},
  Programming:{question:'Which language is primarily used for React components?',answers:['Java','Python','JavaScript','C'],correct:2},
  'Data Structures':{question:'Which data structure follows FIFO order?',answers:['Stack','Queue','Tree','Graph'],correct:1},
  Communication:{question:'What is the strongest opening for an interview answer?',answers:['A relevant summary','A joke','A silence','A complaint'],correct:0},
}

export default function SubjectPractice(){
  const [selected,setSelected]=useState(null)
  const [answer,setAnswer]=useState(null)
  const [finished,setFinished]=useState(false)
  const [filter,setFilter]=useState('All')

  const visible=filter==='All'?subjects:subjects.filter(subject=>subject.title===filter)

  if(finished&&selected){
    const quiz=questions[selected.title]
    const isCorrect=answer===quiz.correct
    return <div className="subject-score"><div className="subject-score-icon"><Trophy size={30}/></div><p className="eyebrow">PRACTICE COMPLETE</p><h1>{isCorrect?'Excellent answer!':'Good attempt!'}</h1><p>You completed the {selected.title} practice.</p><div className="subject-score-actions"><button onClick={()=>{setAnswer(null);setFinished(false)}}>Try again</button><button className="primary" onClick={()=>{setSelected(null);setAnswer(null);setFinished(false)}}>Choose another subject</button></div></div>
  }

  if(selected){
    const quiz=questions[selected.title]
    return <div className="subject-quiz"><div className="subject-quiz-head"><div><p className="eyebrow">{selected.title.toUpperCase()} PRACTICE</p><h1>{selected.title} Quiz</h1></div><div className="subject-time"><Clock3 size={16}/> 10 min</div></div><div className="subject-progress"><i/></div><section className="subject-question"><small>QUESTION 1 OF 1</small><h2>{quiz.question}</h2><div className="subject-answers">{quiz.answers.map((option,index)=><button key={option} className={answer===index?'selected':''} onClick={()=>setAnswer(index)}><span>{String.fromCharCode(65+index)}</span>{option}</button>)}</div><button className="primary subject-submit" disabled={answer===null} onClick={()=>setFinished(true)}>Submit answer <ArrowRight size={16}/></button></section></div>
  }

  return <>
    <div className="subject-practice-heading"><div><p className="eyebrow">CHOOSE A SUBJECT</p><h1>Practice & Tests</h1></div><div className="subject-tabs">{['All','Mathematics','Science','English','Programming','Data Structures','Communication'].map(tab=><button key={tab} className={filter===tab?'active':''} onClick={()=>setFilter(tab)}>{tab}</button>)}</div></div>
    <div className="subject-practice-grid">{visible.map(subject=>{const Icon=subject.icon;return <article className="subject-practice-card" key={subject.title}><div className="subject-icon" style={{background:subject.color}}><Icon size={22}/></div><div><small>{subject.title.toUpperCase()}</small><h2>{subject.title}</h2><p>{subject.meta}</p></div><button onClick={()=>setSelected(subject)}>Start practice <ArrowRight size={16}/></button></article>})}</div>
  </>
}
