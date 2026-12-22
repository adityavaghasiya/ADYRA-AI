import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Award, BarChart3, BookOpen, BrainCircuit, Briefcase, CheckCircle2, ChevronRight, Clock3, Flame, Languages, Mic, MessageCircle, Play, RotateCcw, Send, Sparkles, Square, Target, Trophy, Volume2 } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { useApp } from '../context/AppContext'

const moduleCards=[
 {id:'conversation',title:'AI English Conversation',subtitle:'Practice natural daily conversations',icon:MessageCircle,color:'#7667f5',progress:68},
 {id:'speaking',title:'Speaking Practice',subtitle:'Improve pronunciation and fluency',icon:Mic,color:'#ec7b54',progress:54},
 {id:'grammar',title:'Grammar & Vocabulary',subtitle:'Learn rules, words and translations',icon:BookOpen,color:'#38a87d',progress:72},
 {id:'interview',title:'Interview Practice',subtitle:'Prepare for real interviews with AI',icon:Briefcase,color:'#3978f6',progress:46},
]

const conversations=[
 {role:'ai',text:'Hello! How was your day today?',topic:'Daily life'},
 {role:'suggestions',suggestions:['It was good. I learned something new.','My day was busy, but productive.','Today was relaxing and enjoyable.']},
]

const grammarTopics=['Nouns','Pronouns','Verbs','Adjectives','Adverbs','Articles','Prepositions','Present Tenses','Past Tenses','Future Tenses','Active & Passive','Direct & Indirect Speech','Question Formation']
const vocabulary=[
 {word:'Reliable',meaning:'Someone or something you can trust.',hindi:'विश्वसनीय',gujarati:'વિશ્વસનીય',sentence:'Our team needs a reliable internet connection.'},
 {word:'Achieve',meaning:'Successfully reach a goal.',hindi:'प्राप्त करना',gujarati:'હાંસલ કરવું',sentence:'She worked hard to achieve her promotion.'},
 {word:'Confident',meaning:'Feeling sure about yourself or your ability.',hindi:'आत्मविश्वासी',gujarati:'આત્મવિશ્વાસી',sentence:'He spoke confidently during the interview.'},
]

const quiz={question:'Choose the correct sentence.',options:['She go to work every day.','She goes to work every day.','She going to work every day.','She gone to work every day.'],answer:'She goes to work every day.'}
const interviewQuestions=[
 {category:'HR',question:'Tell me about yourself.',ideal:'Give a short professional summary covering your education, key skills, experience and career goal.'},
 {category:'Java',question:'What are the main principles of object-oriented programming?',ideal:'Explain encapsulation, inheritance, polymorphism and abstraction with a practical example.'},
 {category:'JavaScript',question:'Explain the difference between var, let and const.',ideal:'Var is function-scoped, let and const are block-scoped, and const cannot be reassigned.'},
 {category:'React',question:'What is the purpose of React hooks?',ideal:'Hooks let function components use state and lifecycle features without writing class components.'},
]

export default function Communication(){
 const {apiRequest}=useApp()
 const [active,setActive]=useState('overview')
 const [level,setLevel]=useState('Intermediate')
 const [messages,setMessages]=useState(conversations)
 const [draft,setDraft]=useState('')
 const [language,setLanguage]=useState('Gujarati')
 const [loading,setLoading]=useState(false)
 const [progress,setProgress]=useState(()=>JSON.parse(localStorage.getItem('communication-progress')||'{}'))
 const [toast,setToast]=useState('')

 useEffect(()=>{localStorage.setItem('communication-progress',JSON.stringify(progress))},[progress])

 useEffect(()=>{
  apiRequest('/communication/progress').then(data=>{
   if(data?.progress) setProgress(previous=>({...previous,...data.progress,streak:previous.streak||{value:6}}))
  }).catch(()=>{})
 },[apiRequest])

 const saveActivity=async(type,value,score)=>{
  const activity={type,value,score:score||0,createdAt:new Date().toISOString()}
  setProgress(previous=>({...previous, [type]:{value:(previous[type]?.value||0)+value,score:(score ?? previous[type]?.score) || 0,lastActivity:activity.createdAt}}))
  try{await apiRequest('/communication/activity',{method:'POST',body:JSON.stringify(activity)})}catch{}
 }

 const notify=(text)=>{setToast(text);setTimeout(()=>setToast(''),2600)}

 const stats=useMemo(()=>({
  learningTime:Math.max(18,(progress.conversation?.value||0)*3+(progress.speaking?.value||0)*2+(progress.grammar?.value||0)*4),
  conversations:progress.conversation?.value||0,
  speaking:progress.speaking?.value||0,
  grammar:progress.grammar?.value||0,
  vocabulary:progress.vocabulary?.value||0,
  interview:progress.interview?.score||0,
  streak:progress.streak?.value||6,
 }),[progress])

 const sendMessage=(text=draft)=>{
  const value=text.trim(); if(!value)return
  setMessages(old=>[...old,{role:'user',text:value}]);setDraft('');setLoading(true)
  setTimeout(()=>{
   const analysis=analyzeSentence(value)
   setMessages(old=>[...old,
    {role:'ai',text:analysis.natural},
    {role:'correction',original:value,corrected:analysis.corrected,explanation:analysis.explanation,translations:{Hindi:'अपने वाक्य को प्राकृतिक और स्पष्ट बनाने के लिए सही समय और वाक्य संरचना का उपयोग करें।',Gujarati:'તમારા વાક્યને પ્રાકૃતિક અને સ્પષ્ટ બનાવવા માટે યોગ્ય સમય અને વાક્યરચના વાપરો.'}},
    {role:'suggestions',suggestions:['Can you tell me more about that?','What do you usually do?',`Why do you think ${value.toLowerCase().includes('day')?'your day felt that way':'that happened'}?`]},
   ]);setLoading(false);saveActivity('conversation',1,analysis.score)
  },650)
 }

 return <>
  <div className="communication-heading"><div><p className="eyebrow">ENGLISH COMMUNICATION LAB</p><h1>Communication Skills</h1><p>Speak, learn, practice and interview with confidence.</p></div><div className="communication-level"><span>Learning level</span><select value={level} onChange={e=>setLevel(e.target.value)}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></div></div>
  {toast&&<div className="communication-toast"><CheckCircle2 size={16}/>{toast}</div>}

  {active==='overview' ? <Overview moduleCards={moduleCards} setActive={setActive} stats={stats}/> : <>
   <div className="communication-tabs"><button className={active==='overview'?'active':''} onClick={()=>setActive('overview')}><BarChart3 size={15}/> Overview</button>{moduleCards.map(card=>{const Icon=card.icon;return <button key={card.id} className={active===card.id?'active':''} onClick={()=>setActive(card.id)}><Icon size={15}/>{card.title}</button>})}</div>
   {active==='conversation'&&<Conversation messages={messages} draft={draft} setDraft={setDraft} sendMessage={sendMessage} loading={loading} level={level} language={language} setLanguage={setLanguage}/>} 
   {active==='speaking'&&<Speaking saveActivity={saveActivity} notify={notify}/>} 
   {active==='grammar'&&<Grammar saveActivity={saveActivity} notify={notify}/>} 
   {active==='interview'&&<Interview saveActivity={saveActivity} notify={notify}/>} 
  </>}
 </>
}

function Overview({moduleCards,setActive,stats}){
 const week=[{day:'Mon',minutes:22},{day:'Tue',minutes:35},{day:'Wed',minutes:28},{day:'Thu',minutes:48},{day:'Fri',minutes:38},{day:'Sat',minutes:52},{day:'Sun',minutes:31}]
 return <>
  <div className="communication-stats">
   <Metric icon={Clock3} label="Learning time" value={`${stats.learningTime} min`} tone="#7667f5"/> 
   <Metric icon={MessageCircle} label="Conversations" value={stats.conversations} tone="#ec7b54"/> 
   <Metric icon={Mic} label="Speaking sessions" value={stats.speaking} tone="#38a87d"/> 
   <Metric icon={Flame} label="Daily streak" value={`${stats.streak} days`} tone="#e7a83e"/> 
  </div>
  <div className="communication-module-grid">{moduleCards.map((card,index)=>{const Icon=card.icon;return <motion.button initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:index*.06}} className="communication-module-card" key={card.id} onClick={()=>setActive(card.id)}><div className="communication-module-icon" style={{background:`${card.color}20`,color:card.color}}><Icon size={24}/></div><div><h3>{card.title}</h3><p>{card.subtitle}</p></div><div className="communication-card-progress"><span><b>{card.progress}%</b> progress</span><i><em style={{width:`${card.progress}%`,background:card.color}}/></i></div><ChevronRight className="communication-card-arrow" size={18}/></motion.button>})}</div>
  <div className="communication-overview-grid"><section className="communication-panel"><div className="communication-panel-head"><div><small>WEEKLY ACTIVITY</small><h2>Learning progress</h2></div><span><Sparkles size={14}/> +18% this week</span></div><div className="communication-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={week}><XAxis dataKey="day" axisLine={false} tickLine={false}/><YAxis hide/><Tooltip contentStyle={{background:'#171921',border:'1px solid #30343e',borderRadius:'8px',fontSize:'12px'}}/><Line type="monotone" dataKey="minutes" stroke="#7667f5" strokeWidth={3} dot={{r:4,fill:'#7667f5'}}/></LineChart></ResponsiveContainer></div></section><section className="communication-panel"><div className="communication-panel-head"><div><small>COMMUNICATION SCORE</small><h2>Overall improvement</h2></div></div><div className="communication-score"><div className="communication-score-ring"><div><b>{Math.round((stats.conversations*4+stats.speaking*5+stats.grammar*3+stats.interview)/8+42)}</b><small>/100</small></div></div><div><p>Strong speaking confidence</p><span><Target size={14}/> 5-day weekly goal</span></div></div></section></div>
 </>
}

function Metric({icon:Icon,label,value,tone}){return <article className="communication-stat"><div style={{background:`${tone}18`,color:tone}}><Icon size={18}/></div><span><small>{label}</small><b>{value}</b></span></article>}

function Conversation({messages,draft,setDraft,sendMessage,loading,level,language,setLanguage}){
 return <div className="conversation-layout"><section className="conversation-chat"><div className="conversation-head"><div><div className="ai-avatar"><BrainCircuit size={20}/></div><span><b>Emma — AI English Tutor</b><small><i/> Online • {level} level</small></span></div><button><Volume2 size={16}/> Listen</button></div><div className="conversation-messages">{messages.map((message,index)=>message.role==='suggestions'?<div className="reply-suggestions" key={index}><small>SUGGESTED REPLY</small>{message.suggestions.map(reply=><button key={reply} onClick={()=>sendMessage(reply)}>{reply}<ChevronRight size={13}/></button>)}</div>:message.role==='correction'?<div className="correction-card" key={index}><div><CheckCircle2 size={16}/><b>Grammar correction</b></div><p><span>Original:</span> {message.original}</p><p><span>Corrected:</span> {message.corrected}</p><small>{message.explanation}</small><div className="translation-box"><Languages size={14}/><b>{language}:</b> {message.translations[language]}</div></div>:<div className={`chat-message ${message.role}`} key={index}>{message.role==='ai'&&<div className="chat-avatar"><BrainCircuit size={15}/></div>}<p>{message.text}</p></div>) }{loading&&<div className="chat-loading"><i/><i/><i/> Emma is typing</div>}</div><div className="conversation-input"><button className="mic-small" title="Use microphone"><Mic size={17}/></button><input value={draft} onChange={e=>setDraft(e.target.value)} onKeyDown={e=>e.key==='Enter'&&sendMessage()} placeholder="Write or speak in English..."/><button className="send-button" onClick={()=>sendMessage()} aria-label="Send message"><Send size={17}/></button></div></section><aside className="conversation-side"><section className="communication-panel"><div className="communication-panel-head"><div><small>TODAY'S CHALLENGE</small><h2>Describe your day</h2></div></div><p className="challenge-copy">Answer in 3–4 sentences. Emma will correct your grammar and suggest natural alternatives.</p><button className="challenge-button" onClick={()=>sendMessage('I will describe my day in English.')}>Start challenge <Play size={15} fill="currentColor"/></button></section><section className="communication-panel"><div className="communication-panel-head"><div><small>EXPLANATION LANGUAGE</small><h2>Translations</h2></div></div><div className="language-options"><button className={language==='Hindi'?'active':''} onClick={()=>setLanguage('Hindi')}>Hindi</button><button className={language==='Gujarati'?'active':''} onClick={()=>setLanguage('Gujarati')}>Gujarati</button></div></section><section className="communication-panel topic-list"><div className="communication-panel-head"><div><small>CONVERSATION TOPICS</small><h2>Explore</h2></div></div>{['At a restaurant','Job interview','Travel plans','Daily routine','Making friends'].map(topic=><button key={topic}><MessageCircle size={14}/>{topic}<ChevronRight size={14}/></button>)}</section></aside></div>
}

function analyzeSentence(sentence){
 const text=sentence.trim()
 const lower=text.toLowerCase()
 let corrected=text
 let explanation='Your message is clear. Add a complete subject and verb for a natural sentence.'
 let natural='That is interesting. What made it feel that way?'
 let score=78
 if(/\bi (go|come|work|study|learn) every\b/i.test(text)){corrected=text.replace(/\bi (go|come|work|study|learn) every/i,(m,v)=>`I ${v==='go'?'go':v}s every`) }
 if(/\bi am (good|happy|tired|busy)\b/i.test(text)) explanation='“I am” is correct for describing a present state or feeling.'
 if(text.split(/\s+/).length<4){corrected=text.endsWith('.')?text:`${text}.`;explanation='Use a complete sentence with a subject and supporting detail.';score=68}
 if(lower.includes('good')) natural='I am glad to hear that. What was the best part of your day?'
 if(lower.includes('busy')) natural='Your day sounds productive. What kept you busy?'
 if(lower.includes('bad')||lower.includes('tired')) natural='I am sorry to hear that. Would you like to tell me what happened?'
 return {corrected,natural,explanation,score}
}

function Speaking({saveActivity,notify}){
 const [spoken,setSpoken]=useState('')
 const [listening,setListening]=useState(false)
 const [feedback,setFeedback]=useState(null)
 const recognitionRef=useRef(null)

 const startListening=()=>{
  const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition
  if(!SpeechRecognition){notify('Speech recognition is not supported by this browser. Try Chrome or Edge.');return}
  const recognition=new SpeechRecognition();recognition.lang='en-US';recognition.interimResults=false;recognition.continuous=false
  recognition.onresult=(event)=>{const text=event.results[0][0].transcript;setSpoken(text);analyze(text)}
  recognition.onend=()=>setListening(false);recognition.onerror=()=>{setListening(false);notify('Could not access the microphone. Check browser permission.')}
  recognitionRef.current=recognition;recognition.start();setListening(true)
 }
 const stopListening=()=>{recognitionRef.current?.stop();setListening(false)}
 const analyze=(text)=>{
  const words=text.trim().split(/\s+/).filter(Boolean).length
  const score=Math.min(96,55+words*5)
  const feedback={accuracy:score,fluency:Math.min(92,62+words*3),pronunciation:Math.min(90,58+words*4),suggestion:'Pause naturally between ideas and stress the important words.'}
  setFeedback(feedback);saveActivity('speaking',1,score)
 }
 const speak=(text)=>{if('speechSynthesis' in window){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(text))}}

 return <div className="speaking-layout"><section className="speaking-practice communication-panel"><div className="communication-panel-head"><div><small>DAILY SPEAKING EXERCISE</small><h2>Read the sentence clearly</h2></div><span className="difficulty-pill">Intermediate</span></div><blockquote>“I enjoy learning new skills because they help me grow professionally.”</blockquote><div className="speaking-controls"><button className="listen-button" onClick={()=>speak('I enjoy learning new skills because they help me grow professionally')}><Volume2 size={16}/> Listen example</button><button className={`record-button ${listening?'recording':''}`} onClick={listening?stopListening:startListening}>{listening?<Square size={17} fill="currentColor"/>:<Mic size={17}/>} {listening?'Stop recording':'Start speaking'}</button></div>{spoken&&<div className="spoken-result"><small>YOUR SPOKEN SENTENCE</small><p>{spoken}</p><span>Suggested: <b>I enjoy learning new skills because they help me grow professionally.</b></span></div>}<div className="pronunciation-words">{['achieve','professional','comfortable','confidence','communication'].map(word=><button key={word} onClick={()=>speak(word)}><Volume2 size={13}/>{word}</button>)}</div></section><aside className="communication-panel speaking-feedback"><div className="communication-panel-head"><div><small>AI FEEDBACK</small><h2>Speaking analysis</h2></div></div>{feedback?<><div className="feedback-score"><div><b>{feedback.accuracy}</b><small>Sentence score</small></div></div>{[['Pronunciation',feedback.pronunciation],['Fluency',feedback.fluency],['Accuracy',feedback.accuracy]].map(([label,value])=><div className="feedback-row" key={label}><span>{label}<b>{value}%</b></span><i><em style={{width:`${value}%`}}/></i></div>)}<div className="feedback-tip"><Sparkles size={15}/><p>{feedback.suggestion}</p></div></>:<div className="feedback-empty"><Mic size={28}/><h3>Ready to analyze</h3><p>Record a sentence to receive pronunciation, fluency and accuracy feedback.</p></div>} </aside></div>
}

function Grammar({saveActivity,notify}){
 const [tab,setTab]=useState('Grammar')
 const [topic,setTopic]=useState(grammarTopics[0])
 const [selected,setSelected]=useState('')
 const [answered,setAnswered]=useState(false)
 const [completed,setCompleted]=useState(()=>JSON.parse(localStorage.getItem('communication-completed')||'[]'))

 const complete=()=>{const next=[...new Set([...completed,topic])];setCompleted(next);localStorage.setItem('communication-completed',JSON.stringify(next));saveActivity('grammar',1,selected===quiz.answer?100:75);notify(`${topic} lesson saved as completed`)}

 return <div className="grammar-layout"><aside className="grammar-sidebar"><div className="grammar-tabs"><button className={tab==='Grammar'?'active':''} onClick={()=>setTab('Grammar')}>Grammar</button><button className={tab==='Vocabulary'?'active':''} onClick={()=>setTab('Vocabulary')}>Vocabulary</button></div>{tab==='Grammar'?<div className="topic-list">{grammarTopics.map((item,index)=><button className={topic===item?'active':''} key={item} onClick={()=>{setTopic(item);setSelected('');setAnswered(false)}}><span>{String(index+1).padStart(2,'0')}</span><b>{item}</b>{completed.includes(item)?<CheckCircle2 size={15}/>:<ChevronRight size={15}/>}</button>)}</div>:<div className="vocab-list">{vocabulary.map(item=><article key={item.word}><div><b>{item.word}</b><small>{item.guJarati||item.gujarati}</small></div><p>{item.meaning}</p><div className="translation-line"><span>हिंदी: {item.hindi}</span><span>ગુજરાતી: {item.gujarati}</span></div><blockquote>“{item.sentence}”</blockquote></article>)}</div>}</aside><section className="grammar-content communication-panel">{tab==='Grammar'?<><div className="lesson-head"><div><small>GRAMMAR LESSON • BEGINNER TO ADVANCED</small><h2>{topic}</h2></div><span>{completed.includes(topic)?'Completed':'In progress'}</span></div><div className="lesson-explanation"><h3>Simple explanation</h3><p>{topic==='Nouns'?'A noun names a person, place, animal, object or idea. It can be a common noun or a proper noun.':`Use ${topic.toLower()} correctly by understanding the relationship between the subject, action and context. Read the example, identify the rule, and apply it in your own sentence.`}</p><div className="lesson-example"><span>English example</span><b>{topic==='Nouns'?'Ahmedabad is a beautiful city.':'I use simple English every day to practice clearly.'}</b><p>ગુજરાતી: અમદાવાદ સુંદર શહેર છે.</p><p>हिंदी: अहमदाबाद एक सुंदर शहर है।</p></div></div><div className="mini-quiz"><small>PRACTICE QUESTION</small><h3>{quiz.question}</h3><div className="quiz-options">{quiz.options.map(option=><button key={option} className={selected===option?(option===quiz.answer?'correct':'incorrect'):''} onClick={()=>{if(!answered){setSelected(option);setAnswered(true)}}}><span>{String.fromCharCode(65+quiz.options.indexOf(option))}</span>{option}{selected===option&&<CheckCircle2 size={15}/>}</button>)}</div>{answered&&<div className="quiz-answer"><b>{selected===quiz.answer?'Excellent!':'Review the answer'}</b><p>{selected===quiz.answer?'Subject-verb agreement is correct.':'For he/she/it, the verb normally takes “s” in the simple present tense.'}</p></div>}<button className="complete-button" onClick={complete}><CheckCircle2 size={16}/> Mark lesson complete</button></div></>:<><div className="lesson-head"><div><small>DAILY VOCABULARY</small><h2>Build your word power</h2></div><span>{vocabulary.length} words</span></div><div className="vocab-table"><table><thead><tr><th>Word</th><th>Meaning</th><th>Hindi</th><th>Gujarati</th><th>Example</th></tr></thead><tbody>{vocabulary.map(item=><tr key={item.word}><td>{item.word}</td><td>{item.meaning}</td><td>{item.hindi}</td><td>{item.gujarati}</td><td>{item.sentence}</td></tr>)}</tbody></table></div><button className="complete-button" onClick={()=>{saveActivity('vocabulary',vocabulary.length,90);notify(`${vocabulary.length} vocabulary words saved`)}}>Finish vocabulary practice <ChevronRight size={16}/></button></>}</section></div>
}

function Interview({saveActivity,notify}){
 const [category,setCategory]=useState('HR')
 const [index,setIndex]=useState(0)
 const [answer,setAnswer]=useState('')
 const [result,setResult]=useState(null)
 const filtered=interviewQuestions.filter(item=>item.category===category)
 const question=filtered[index]||interviewQuestions[0]

 const evaluate=()=>{
  if(answer.trim().length<12){notify('Write at least 12 characters to receive feedback');return}
  const words=answer.trim().split(/\s+/).length
  const score=Math.min(96,55+Math.min(words,18)*2)
  const areas=[]
  if(words<20)areas.push('Add more specific examples')
  if(!/\b(i|my|myself|team|experience|skill)\b/i.test(answer))areas.push('Use a clear first-person structure')
  setResult({score,areas:areas.length?areas:['Maintain a confident pace','Keep the answer concise and structured'],communication:words>30?'Clear':'Needs more detail'})
  saveActivity('interview',1,score)
 }
 const next=()=>{setIndex(value=>(value+1)%Math.max(1,filtered.length));setAnswer('');setResult(null)}

 return <div className="interview-layout"><aside className="interview-sidebar communication-panel"><div className="communication-panel-head"><div><small>MOCK INTERVIEW</small><h2>Choose a category</h2></div></div>{['HR','Java','JavaScript','React'].map(item=><button className={category===item?'active':''} key={item} onClick={()=>{setCategory(item);setIndex(0);setAnswer('');setResult(null)}}>{item==='HR'?<Briefcase size={16}/>:<BrainCircuit size={16}/>} {item==='HR'?'HR & Fresher':item==='Java'?'Java':item==='JavaScript'?'JavaScript': 'React.js'}<ChevronRight size={14}/></button>)}</aside><section className="interview-main communication-panel"><div className="interviewer-head"><div className="interviewer-avatar"><Briefcase size={20}/></div><span><b>AI Interviewer</b><small>Question {index+1} • {category}</small></span><div className="mock-status"><i/> Mock session</div></div><div className="interview-question"><small>CURRENT QUESTION</small><h2>{question.question}</h2></div><textarea value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Type your answer here... You can also use your microphone for speaking practice."/><div className="interview-actions"><button className="speak-answer"><Mic size={16}/> Speak answer</button><button className="evaluate-answer" onClick={evaluate}><Sparkles size={16}/> Evaluate answer</button></div>{result&&<motion.div initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} className="interview-result"><div className="interview-score"><Award size={20}/><span><b>{result.score}</b><small>Performance score</small></span></div><div className="ideal-answer"><small>IDEAL ANSWER</small><p>{question.ideal}</p></div><div className="improvement-list"><small>IMPROVEMENT RECOMMENDATIONS</small>{result.areas.map(area=><p key={area}><CheckCircle2 size={14}/>{area}</p>)}</div><div className="weak-area"><Trophy size={15}/><span>Communication: <b>{result.communication}</b></span><button onClick={next}>Next question <ChevronRight size={14}/></button></div></motion.div>}</section></div>
}