import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import Database from 'better-sqlite3'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const app = express()
const port = process.env.PORT || 4000
const jwtSecret = process.env.JWT_SECRET || 'jlearning-local-development-secret'
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const db = new Database(path.join(__dirname, 'jlearning.sqlite'))

db.pragma('journal_mode = WAL')
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    category TEXT,
    age INTEGER,
    language TEXT,
    interests TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    lessons INTEGER NOT NULL,
    progress INTEGER DEFAULT 0,
    color TEXT,
    icon TEXT
  );
  CREATE TABLE IF NOT EXISTS user_progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    course_id INTEGER NOT NULL,
    progress INTEGER DEFAULT 0,
    completed INTEGER DEFAULT 0,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, course_id),
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(course_id) REFERENCES courses(id)
  );
  CREATE TABLE IF NOT EXISTS practice_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    topic TEXT NOT NULL,
    score INTEGER NOT NULL,
    total INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );
  CREATE TABLE IF NOT EXISTS communication_activity (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    activity_type TEXT NOT NULL,
    value INTEGER DEFAULT 0,
    score INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );
`)

const courseCount = db.prepare('SELECT COUNT(*) AS count FROM courses').get().count
if (!courseCount) {
  const insert = db.prepare('INSERT INTO courses (title, category, lessons, progress, color, icon) VALUES (?, ?, ?, ?, ?, ?)')
  const seed = db.transaction(() => {
    insert.run('Complete DSA with Java', 'College', 42, 68, '#7667f5', 'DSA')
    insert.run('English Communication', 'Communication', 28, 42, '#ec7b54', 'EN')
    insert.run('Python for Beginners', 'Programming', 36, 25, '#4a91de', 'PY')
    insert.run('Class 10 Mathematics', 'School', 32, 81, '#22a07a', '10')
  })
  seed()
}

app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] }))
app.use(express.json({ limit: '1mb' }))

const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  category: user.category,
  age: user.age,
  language: user.language,
  interests: user.interests ? JSON.parse(user.interests) : []
})

function authRequired(req, res, next) {
  const header = req.headers.authorization
  const token = header?.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({ message: 'Authentication required' })
  try {
    req.userId = jwt.verify(token, jwtSecret).id
    next()
  } catch {
    res.status(401).json({ message: 'Invalid or expired session' })
  }
}

app.get('/api/health', (req, res) => res.json({ status: 'ok', database: 'sqlite' }))

app.post('/api/auth/register', (req, res) => {
  const { name, email, password, category, age, language, interests } = req.body
  if (!name?.trim() || !email?.trim() || !password) return res.status(400).json({ message: 'Name, email and password are required' })
  if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' })
  const normalizedEmail = email.trim().toLowerCase()
  if (db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail)) return res.status(409).json({ message: 'An account with this email already exists' })
  const result = db.prepare(`INSERT INTO users (name, email, password_hash, category, age, language, interests)
    VALUES (?, ?, ?, ?, ?, ?, ?)`).run(name.trim(), normalizedEmail, bcrypt.hashSync(password, 10), category || null, age || null, language || 'English', JSON.stringify(interests || []))
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid)
  const token = jwt.sign({ id: user.id }, jwtSecret, { expiresIn: '7d' })
  res.status(201).json({ token, user: publicUser(user) })
})

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required' })
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.trim().toLowerCase())
  if (!user || !bcrypt.compareSync(password, user.password_hash)) return res.status(401).json({ message: 'Invalid email or password' })
  const token = jwt.sign({ id: user.id }, jwtSecret, { expiresIn: '7d' })
  res.json({ token, user: publicUser(user) })
})

app.get('/api/auth/me', authRequired, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId)
  if (!user) return res.status(404).json({ message: 'User not found' })
  res.json({ user: publicUser(user) })
})

app.patch('/api/auth/me', authRequired, (req, res) => {
  const allowed = ['name', 'category', 'age', 'language', 'interests']
  const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)))
  if (Object.keys(updates).length === 0) return res.status(400).json({ message: 'No valid profile fields supplied' })
  const fields = Object.keys(updates).map(key => `${key} = ?`).join(', ')
  const values = Object.entries(updates).map(([key, value]) => key === 'interests' ? JSON.stringify(value || []) : value)
  db.prepare(`UPDATE users SET ${fields} WHERE id = ?`).run(...values, req.userId)
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId)
  res.json({ user: publicUser(user) })
})

app.get('/api/courses', (req, res) => {
  const { category } = req.query
  const courses = category
    ? db.prepare('SELECT * FROM courses WHERE category = ? ORDER BY id').all(category)
    : db.prepare('SELECT * FROM courses ORDER BY id').all()
  res.json({ courses })
})

app.get('/api/courses/:id', (req, res) => {
  const course = db.prepare('SELECT * FROM courses WHERE id = ?').get(req.params.id)
  if (!course) return res.status(404).json({ message: 'Course not found' })
  res.json({ course })
})

app.get('/api/progress', authRequired, (req, res) => {
  const progress = db.prepare(`SELECT c.*, up.progress AS completed_progress, up.completed
    FROM courses c LEFT JOIN user_progress up ON up.course_id = c.id AND up.user_id = ?
    ORDER BY c.id`).all(req.userId)
  res.json({ progress })
})

app.put('/api/progress/:courseId', authRequired, (req, res) => {
  const courseId = Number(req.params.courseId)
  const progress = Math.max(0, Math.min(100, Number(req.body.progress) || 0))
  if (!db.prepare('SELECT id FROM courses WHERE id = ?').get(courseId)) return res.status(404).json({ message: 'Course not found' })
  db.prepare(`INSERT INTO user_progress (user_id, course_id, progress, completed)
    VALUES (?, ?, ?, ?) ON CONFLICT(user_id, course_id) DO UPDATE SET
    progress = excluded.progress, completed = excluded.completed, updated_at = CURRENT_TIMESTAMP`)
    .run(req.userId, courseId, progress, progress >= 100 ? 1 : 0)
  res.json({ courseId, progress, completed: progress >= 100 })
})

app.post('/api/practice/results', authRequired, (req, res) => {
  const { topic = 'General Practice', score = 0, total = 0 } = req.body
  if (total < 1) return res.status(400).json({ message: 'Total questions must be greater than zero' })
  db.prepare('INSERT INTO practice_results (user_id, topic, score, total) VALUES (?, ?, ?, ?)')
    .run(req.userId, topic, Math.max(0, Number(score)), Math.max(1, Number(total)))
  res.status(201).json({ topic, score, total })
})

app.get('/api/practice/results', authRequired, (req, res) => {
  const results = db.prepare('SELECT * FROM practice_results WHERE user_id = ? ORDER BY created_at DESC LIMIT 50').all(req.userId)
  res.json({ results })
})

app.post('/api/communication/activity', authRequired, (req, res) => {
  const { type = 'general', value = 1, score = 0 } = req.body
  const allowed = ['conversation', 'speaking', 'grammar', 'vocabulary', 'interview', 'general']
  if (!allowed.includes(type)) return res.status(400).json({ message: 'Invalid communication activity type' })
  db.prepare('INSERT INTO communication_activity (user_id, activity_type, value, score) VALUES (?, ?, ?, ?)').run(req.userId, type, Math.max(0, Number(value) || 0), Math.max(0, Math.min(100, Number(score) || 0)))
  res.status(201).json({ saved: true })
})

app.get('/api/communication/progress', authRequired, (req, res) => {
  const rows = db.prepare(`SELECT activity_type,
    SUM(value) AS total_value,
    AVG(score) AS average_score,
    COUNT(*) AS sessions,
    MAX(created_at) AS last_activity
    FROM communication_activity WHERE user_id = ? GROUP BY activity_type`).all(req.userId)
  const byType = Object.fromEntries(rows.map(row => [row.activity_type, {
    value: row.total_value,
    score: Math.round(row.average_score || 0),
    sessions: row.sessions,
    lastActivity: row.last_activity
  }]))
  res.json({ progress: byType, activities: db.prepare('SELECT activity_type, value, score, created_at FROM communication_activity WHERE user_id = ? ORDER BY created_at DESC LIMIT 50').all(req.userId) })
})

const compilerLanguages = {
  C: { compiler: 'gcc-head-c' },
  'C++': { compiler: 'gcc-head-pp' },
  'C#': { compiler: 'mono-6.12.0.199' },
  Java: { local: 'java' },
  JavaScript: { compiler: 'nodejs-20.17.0' },
  TypeScript: { compiler: 'nodejs-20.17.0', wrapper: 'typescript' },
  Python: { compiler: 'cpython-3.10.22' },
  'Python 2': { compiler: 'cpython-2.7.18' },
  Go: { compiler: 'go-1.24.13' },
  PHP: { compiler: 'php-8.2.24' },
  Ruby: { compiler: 'ruby-3.3.11' },
  Rust: { compiler: 'rust-1.100.0' },
  Kotlin: { compiler: 'gcc-head' },
  Swift: { compiler: 'swift-6.0.1' },
  R: { compiler: 'r-4.4.1' },
  Perl: { compiler: 'perl-5.44.0' },
  Bash: { compiler: 'bash' }
}

app.post('/api/compiler/run', async (req, res) => {
  const { language, code, stdin = '' } = req.body
  const config = compilerLanguages[language]
  if (!config) return res.status(400).json({ message: 'Unsupported programming language' })
  if (typeof code !== 'string' || !code.trim()) return res.status(400).json({ message: 'Source code is required' })

  try {
    if (config.local === 'java') {
      const fs = await import('node:fs/promises')
      const os = await import('node:os')
      const cp = await import('node:child_process')
      const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'jlearning-java-'))
      const file = path.join(dir, 'Main.java')
      await fs.writeFile(file, code)
      const jdkBin = path.join(__dirname, '..', 'src', 'pages', 'oracleJdk-27', 'bin')
      const javac = path.join(jdkBin, 'javac.exe')
      const java = path.join(jdkBin, 'java.exe')
      const compile = cp.spawnSync(javac, [file], { encoding: 'utf8', timeout: 15000 })
      if (compile.status !== 0) {
        await fs.rm(dir, { recursive: true, force: true })
        return res.json({ output: compile.stderr || compile.stdout || 'Compilation failed', stdout: '', stderr: compile.stderr || '', exitCode: compile.status, language })
      }
      const run = cp.spawnSync(java, ['-cp', dir, 'Main'], { input: String(stdin || ''), encoding: 'utf8', timeout: 15000 })
      await fs.rm(dir, { recursive: true, force: true })
      return res.json({ output: [run.stderr?.trim(), run.stdout?.trim()].filter(Boolean).join('\n'), stdout: run.stdout || '', stderr: run.stderr || '', exitCode: run.status, language })
    }

    if (config.wrapper === 'typescript') {
      const response = await fetch('https://wandbox.org/api/compile.json', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: `console.log((async () => { ${code.replace(/^/, 'return ')} })());`, compiler: 'nodejs-20.17.0', stdin: String(stdin || '') }),
        signal: AbortSignal.timeout(20000)
      })
      if (!response.ok) return res.status(502).json({ message: 'The code execution service is unavailable' })
      const result = await response.json()
      const output = [result.compiler_error, result.compiler_output, result.program_error, result.program_output].filter(Boolean).join('\n').trim()
      return res.json({ output, stdout: result.program_output || '', stderr: result.program_error || result.compiler_error || '', exitCode: result.status ?? null, language })
    }

    const response = await fetch('https://wandbox.org/api/compile.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, compiler: config.compiler, stdin: String(stdin || '').slice(0, 10000) }),
      signal: AbortSignal.timeout(20000)
    })

    if (!response.ok) {
      const details = await response.text()
      return res.status(502).json({ message: 'The code execution service is unavailable', details: details.slice(0, 500) })
    }

    const result = await response.json()
    const output = [result.compiler_error, result.compiler_output, result.program_error, result.program_output]
      .filter(Boolean).join('\n').trim()
    res.json({
      output,
      stdout: result.program_output || '',
      stderr: result.program_error || result.compiler_error || '',
      exitCode: result.status ?? null,
      language
    })
  } catch (error) {
    const message = error.name === 'TimeoutError' ? 'Code execution timed out' : 'Unable to connect to the code execution service'
    res.status(504).json({ message })
  }
})

app.post('/api/translate', async (req, res) => {
  const { text = '', source = 'en', target = 'hi' } = req.body
  const cleanText = String(text).trim()
  if (!cleanText) return res.status(400).json({ message: 'Text to translate is required' })
  if (source === target) return res.json({ translatedText: cleanText, detectedLanguage: source })

  try {
    const pair = `${source}|${target}`
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(cleanText.slice(0, 500))}&langpair=${encodeURIComponent(pair)}`
    const response = await fetch(url, { signal: AbortSignal.timeout(15000) })
    if (!response.ok) return res.status(502).json({ message: 'The translation service is unavailable' })
    const result = await response.json()
    const translatedText = result?.responseData?.translatedText
    if (!translatedText) return res.status(502).json({ message: 'Could not translate this text' })
    res.json({ translatedText, detectedLanguage: result?.responseData?.detectedLanguage || source })
  } catch (error) {
    const message = error.name === 'TimeoutError' ? 'Translation request timed out' : 'Unable to connect to the translation service'
    res.status(504).json({ message })
  }
})

const assistantAnswer = (message) => {
  const q = String(message || '').toLowerCase()
  if (/hello|hi\b|hey/.test(q)) return 'Hello! I’m your Jlearning AI study assistant. Ask me to explain a concept, solve a problem, prepare for an interview, or create a short study plan.'
  if (/array/.test(q)) return 'A Java array stores a fixed-size collection of elements of the same type.\n\nExample:\nint[] numbers = {10, 20, 30};\nSystem.out.println(numbers[0]);\n\nKey points:\n• Length is fixed after creation.\n• Indexing starts at 0.\n• Use a loop to visit every element.\n• Use ArrayList when you need a dynamic size.'
  if (/tree|binary search tree|bst/.test(q)) return 'A Binary Search Tree (BST) keeps data ordered: for every node, values in the left subtree are smaller and values in the right subtree are larger.\n\nCommon operations:\n• Search: average O(log n)\n• Insertion: average O(log n)\n• Traversals: inorder, preorder, postorder\n• Worst case may become O(n) if the tree is unbalanced.'
  if (/dsa|algorithm|data structure/.test(q)) return 'For DSA, follow a consistent pattern:\n1. Understand the input and expected output.\n2. Identify constraints and edge cases.\n3. Start with a simple solution.\n4. Analyse time and space complexity.\n5. Improve it with a suitable data structure.\n6. Test normal, empty, large, and duplicate inputs.'
  if (/grammar|english|sentence|tense/.test(q)) return 'A complete sentence needs a subject and a verb. Start by identifying: who or what performs the action, the action itself, and the time it happens.\n\nPresent: I study every day.\nPast: I studied yesterday.\nFuture: I will study tomorrow.'
  if (/interview|resume|job/.test(q)) return 'For interview preparation:\n• Review your projects and explain the problem, architecture, trade-offs, and your contribution.\n• Practice data structures and algorithms in a timed environment.\n• Prepare examples of teamwork, challenge, and learning.\n• Explain solutions out loud and ask clarifying questions.'
  if (/study plan|plan|today/.test(q)) return 'Here is a focused 45-minute plan:\n• 5 min: revise yesterday’s concept\n• 20 min: learn one small topic\n• 10 min: solve two practice questions\n• 10 min: make a summary and review mistakes\n\nDo not switch subjects until you finish the current cycle.'
  if (/python/.test(q)) return 'Python is excellent for beginners and data work. A useful learning loop is: variables → conditions → loops → functions → collections → modules → small projects. Try this pattern:\n\nfor item in ["learn", "practice", "review"]:\n    print(item)'
  if (/javascript|react|web/.test(q)) return 'For JavaScript and React, build in this order: variables and functions, arrays and objects, DOM basics, asynchronous JavaScript, components, props, state, effects, then routing. A small to-do app or quiz app is ideal for practice.'
  if (/thank/.test(q)) return 'You’re welcome! Tell me the topic or question you want to practice next.'
  return 'Let’s break that down step by step. First, identify the goal, the given information, and the unknown. Then solve a small example, explain why each step works, and test the result with an edge case. Share the exact topic or code and I’ll give you a more focused explanation.'
}

app.post('/api/assistant', async (req, res) => {
  const { message = '', history = [] } = req.body
  const cleanMessage = String(message).trim()
  if (!cleanMessage) return res.status(400).json({ message: 'A message is required' })

  const apiKey = process.env.OPENAI_API_KEY
  if (apiKey) {
    try {
      const messages = [
        { role: 'system', content: 'You are Jlearning AI, a friendly, concise educational tutor. Explain concepts clearly, use simple examples, and ask a helpful follow-up question.' },
        ...history.slice(-8).map(item => ({ role: item.role === 'ai' ? 'assistant' : 'user', content: item.text })),
        { role: 'user', content: cleanMessage }
      ]
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({ model: process.env.OPENAI_MODEL || 'gpt-4o-mini', messages, temperature: 0.7, max_tokens: 500 }),
        signal: AbortSignal.timeout(25000)
      })
      if (response.ok) {
        const result = await response.json()
        return res.json({ reply: result?.choices?.[0]?.message?.content?.trim() || assistantAnswer(cleanMessage), source: 'ai' })
      }
    } catch {}
  }

  res.json({ reply: assistantAnswer(cleanMessage), source: 'local' })
})

app.listen(port, () => console.log(`Jlearning API running at http://localhost:${port}`))
