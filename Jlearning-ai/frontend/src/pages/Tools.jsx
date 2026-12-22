import { useState } from 'react'
import { Play, Trash2, Copy, ArrowUpDown, Send, Bot, User, Plus } from 'lucide-react'

export function Compiler(){
 const snippets={
  C:{file:'main.c',code:'#include <stdio.h>\n\nint main() {\n  printf("Hello, Jlearning!\\n");\n  return 0;\n}'},
  'C++':{file:'main.cpp',code:'#include <iostream>\nusing namespace std;\n\nint main() {\n  cout << "Hello, Jlearning!" << endl;\n  return 0;\n}'},
  'C#':{file:'Main.cs',code:'using System;\n\nclass Program {\n  static void Main() {\n    Console.WriteLine("Hello, Jlearning!");\n  }\n}'},
  Java:{file:'Main.java',code:'public class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello, Jlearning!");\n  }\n}'},
  JavaScript:{file:'main.js',code:'console.log("Hello, Jlearning!");'},
  Python:{file:'main.py',code:'print("Hello, Jlearning!")'},
  'Python 2':{file:'main.py',code:'print "Hello, Jlearning!"'},
  Go:{file:'main.go',code:'package main\nimport "fmt"\n\nfunc main() {\n  fmt.Println("Hello, Jlearning!")\n}'},
  PHP:{file:'main.php',code:'<?php\necho "Hello, Jlearning!\\n";'},
  Ruby:{file:'main.rb',code:'puts "Hello, Jlearning!"'},
  Rust:{file:'main.rs',code:'fn main() {\n    println!("Hello, Jlearning!");\n}'},
  Swift:{file:'main.swift',code:'print("Hello, Jlearning!")'},
  R:{file:'main.r',code:'print("Hello, Jlearning!")'},
  Perl:{file:'main.pl',code:'print "Hello, Jlearning!\\n";'},
  Bash:{file:'main.sh',code:'echo "Hello, Jlearning!"'}
 }
 const [language,setLanguage]=useState('Python')
 const [code,setCode]=useState(snippets.Python.code)
 const [stdin,setStdin]=useState('')
 const [output,setOutput]=useState('')
 const [running,setRunning]=useState(false)
 const changeLanguage=(next)=>{setLanguage(next);setCode(snippets[next].code);setOutput('')}
 const run=async()=>{
  setRunning(true);setOutput('Executing code...')
  try{
   const response=await fetch('http://localhost:4000/api/compiler/run',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({language,code,stdin})})
   const data=await response.json()
   if(!response.ok)throw new Error(data.message||'Code execution failed')
   setOutput([data.stderr?.trim(),data.stdout?.trim()].filter(Boolean).join('\n')||`Process finished with exit code ${data.exitCode ?? 0}.`)
  }catch(error){setOutput(`Error: ${error.message}`)}finally{setRunning(false)}
 }
 const reset=()=>{setCode(snippets[language].code);setOutput('')}
 return <>
  <div className="module-heading">
   <div><p className="eyebrow">MULTI-LANGUAGE WORKSPACE</p><h1>Online Compiler</h1></div>
   <select className="language-select" value={language} onChange={e=>changeLanguage(e.target.value)}>
    {Object.keys(snippets).map(x=><option key={x} value={x}>{x}</option>)}
   </select>
  </div>
  <div className="compiler-layout">
   <div className="editor-panel">
    <div className="editor-toolbar"><span><i/> {snippets[language].file}</span><div>
     <button onClick={reset}><Trash2 size={16}/> Reset</button>
     <button onClick={run} className="run-btn" disabled={running}><Play size={15}/> {running?'Running...':'Run Code'}</button>
    </div></div>
    <textarea aria-label="Source code" spellCheck="false" value={code} onChange={e=>setCode(e.target.value)} autoCapitalize="off"/>
   </div>
   <div className="console-column">
    <section className="panel"><h2>Input <span>stdin</span></h2><textarea value={stdin} onChange={e=>setStdin(e.target.value)} placeholder="Enter input for your program..."/></section>
    <section className="output-panel">
     <div className="output-head"><h2>Output</h2><div><button onClick={()=>navigator.clipboard?.writeText(output)}><Copy size={15}/> Copy</button><button onClick={()=>setOutput('')}><Trash2 size={15}/> Clear</button></div></div>
     <pre>{running?'Executing code...':output||'Run the program to see output here.'}</pre>
    </section>
   </div>
  </div>
 </>
}

export function Translator(){
 const languages=[
  ['en','English'],['hi','Hindi'],['gu','Gujarati'],['bn','Bengali'],['mr','Marathi'],['ta','Tamil'],['te','Telugu'],['kn','Kannada'],['ml','Malayalam'],['pa','Punjabi'],['ur','Urdu'],['ne','Nepali'],['or','Odia'],['as','Assamese'],['sa','Sanskrit'],['es','Spanish'],['fr','French'],['de','German'],['it','Italian'],['pt','Portuguese'],['ru','Russian'],['uk','Ukrainian'],['pl','Polish'],['nl','Dutch'],['sv','Swedish'],['no','Norwegian'],['da','Danish'],['fi','Finnish'],['cs','Czech'],['sk','Slovak'],['hu','Hungarian'],['ro','Romanian'],['bg','Bulgarian'],['hr','Croatian'],['sr','Serbian'],['sl','Slovenian'],['et','Estonian'],['lv','Latvian'],['lt','Lithuanian'],['el','Greek'],['tr','Turkish'],['he','Hebrew'],['ar','Arabic'],['fa','Persian'],['sw','Swahili'],['af','Afrikaans'],['am','Amharic'],['ha','Hausa'],['ig','Igbo'],['yo','Yoruba'],['zu','Zulu'],['xh','Xhosa'],['id','Indonesian'],['ms','Malay'],['tl','Filipino'],['th','Thai'],['vi','Vietnamese'],['lo','Lao'],['km','Khmer'],['my','Myanmar'],['zh-CN','Chinese (Simplified)'],['zh-TW','Chinese (Traditional)'],['ja','Japanese'],['ko','Korean'],['mn','Mongolian'],['ka','Georgian'],['hy','Armenian'],['az','Azerbaijani'],['kk','Kazakh'],['uz','Uzbek'],['is','Icelandic'],['ga','Irish'],['cy','Welsh'],['eu','Basque'],['ca','Catalan'],['gl','Galician'],['mt','Maltese']
 ]
 const [source,setSource]=useState('en'),[target,setTarget]=useState('gu')
 const [input,setInput]=useState('Learning every day makes me stronger.'),[output,setOutput]=useState(''),[translating,setTranslating]=useState(false)
 const translate=async()=>{
  if(!input.trim())return
  setTranslating(true);setOutput('Translating...')
  try{
   const response=await fetch('http://localhost:4000/api/translate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:input,source,target})})
   const data=await response.json()
   if(!response.ok)throw new Error(data.message||'Translation failed')
   setOutput(data.translatedText)
  }catch(error){setOutput(`Error: ${error.message}`)}finally{setTranslating(false)}
 }
 const swap=()=>{if(source===target)return;setSource(target);setTarget(source);setInput(output||input);setOutput(input)}
 const sourceName=languages.find(([code])=>code===source)?.[1]
 const targetName=languages.find(([code])=>code===target)?.[1]
 return <>
  <div className="module-heading"><div><p className="eyebrow">GLOBAL LANGUAGE TOOLS</p><h1>AI Translator</h1></div></div>
  <div className="translator-card">
   <div className="translation-toolbar">
    <select value={source} onChange={e=>setSource(e.target.value)}>{languages.map(([code,name])=><option key={code} value={code}>{name}</option>)}</select>
    <button onClick={swap} title="Swap languages"><ArrowUpDown size={17}/></button>
    <select value={target} onChange={e=>setTarget(e.target.value)}>{languages.map(([code,name])=><option key={code} value={code}>{name}</option>)}</select>
   </div>
   <div className="translation-grid">
    <div><div className="translation-label"><span>{sourceName}</span><small>{input.length}/500</small></div><textarea value={input} onChange={e=>setInput(e.target.value)} maxLength={500} placeholder="Enter text to translate..."/></div>
    <div><div className="translation-label"><span>{targetName}</span>{output&&<button onClick={()=>navigator.clipboard?.writeText(output)}><Copy size={14}/> Copy</button>}</div><textarea value={output} readOnly placeholder="Your translation will appear here..."/></div>
   </div>
   <div className="translation-actions"><button onClick={()=>{setInput('');setOutput('')}}>Clear</button><button className="primary" onClick={translate} disabled={translating}>{translating?'Translating...':'Translate'} <Send size={16}/></button></div>
  </div>
 </>
}

export function Assistant(){
 const greeting={role:'ai',text:'Hello Alex! I’m your Jlearning AI assistant. What would you like to learn today?'}
 const [messages,setMessages]=useState([greeting])
 const [text,setText]=useState(''),[loading,setLoading]=useState(false)
 const reset=()=>{setMessages([greeting]);setText('')}
 const send=async(value=text)=>{
  const clean=String(value||'').trim()
  if(!clean||loading)return
  const next=[...messages,{role:'user',text:clean}]
  setMessages(next);setText('');setLoading(true)
  try{
   const response=await fetch('http://localhost:4000/api/assistant',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:clean,history:next})})
   const data=await response.json()
   if(!response.ok)throw new Error(data.message||'Unable to get a response')
   setMessages(current=>[...current,{role:'ai',text:data.reply||'I could not prepare a response.'}])
  }catch(error){setMessages(current=>[...current,{role:'ai',text:`Error: ${error.message}`}])}finally{setLoading(false)}
 }
 return <div className="chat-layout">
  <aside className="chat-history">
   <button className="primary full" onClick={reset}><Plus size={16}/> New conversation</button>
   <div className="history-date">TODAY</div>
   <button className="history-item active">Java Arrays explained</button>
   <button className="history-item">Interview preparation</button>
   <button className="history-item">DSA study plan</button>
  </aside>
  <section className="chat-main">
   <div className="chat-head">
    <div><div className="assistant-avatar"><Bot size={20}/></div><div><h2>Jlearning AI</h2><small><i/> Ready to help</small></div></div>
    <button onClick={reset}>Clear chat</button>
   </div>
   <div className="chat-messages">
    {messages.map((m,i)=><div className={`message ${m.role}`} key={i}><div className="message-avatar">{m.role==='ai'?<Bot size={17}/>:<User size={17}/>}</div><div><p>{m.text}</p>{m.role==='ai'&&<button onClick={()=>navigator.clipboard?.writeText(m.text)}><Copy size={14}/> Copy</button>}</div></div>)}
    {loading&&<div className="message ai"><div className="message-avatar"><Bot size={17}/></div><div className="typing"><i/><i/><i/></div></div>}
   </div>
   <div className="suggestions">{['Explain Java arrays','Teach me grammar','Solve a DSA problem','Prepare me for interview'].map(s=><button onClick={()=>send(s)} key={s}>{s}</button>)}</div>
   <div className="chat-input"><input value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>e.key==='Enter'&&!e.shiftKey&&send()} placeholder="Ask about any topic..."/><button onClick={()=>send()} disabled={loading||!text.trim()}><Send size={18}/></button></div>
  </section>
 </div>
}
