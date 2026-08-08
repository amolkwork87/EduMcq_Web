import { useState } from 'react'
import { Button } from 'primereact/button'
import { Card } from 'primereact/card'
import { Column } from 'primereact/column'
import { DataTable } from 'primereact/datatable'
import { FileUpload } from 'primereact/fileupload'
import { InputText } from 'primereact/inputtext'
import { Password } from 'primereact/password'
import { Tag } from 'primereact/tag'
import './App.css'

type Role = 'admin' | 'user'
type AuthMode = 'login' | 'signup' | 'forgot'
type View = 'overview' | 'quizzes' | 'upload' | 'results'

const results = [
  { quiz: 'Physics fundamentals', attempts: 128, average: '82%', status: 'Published' },
  { quiz: 'Algebra checkpoint', attempts: 96, average: '76%', status: 'Published' },
  { quiz: 'Biology warm-up', attempts: 64, average: '89%', status: 'Draft' },
]

function App() {
  const [role, setRole] = useState<Role | null>(null)
  const [authMode, setAuthMode] = useState<AuthMode>('login')
  const [view, setView] = useState<View>('overview')
  const [fileName, setFileName] = useState('')

  if (!role) {
    return <AuthScreen authMode={authMode} setAuthMode={setAuthMode} setRole={setRole} />
  }

  const isAdmin = role === 'admin'
  const pageTitle = view === 'overview' ? 'Good morning, Amol' : view === 'quizzes' ? 'My quizzes' : view === 'upload' ? 'Bulk upload' : 'Results overview'

  return (
    <main className="dashboard-shell">
      <aside className="sidebar">
        <div className="brand-mark"><i className="pi pi-sparkles" /> EduMCQ</div>
        <p className="nav-label">Workspace</p>
        <NavButton active={view === 'overview'} icon="pi-home" label="Overview" onClick={() => setView('overview')} />
        <NavButton active={view === 'quizzes'} icon="pi-book" label="My quizzes" onClick={() => setView('quizzes')} />
        {isAdmin && <>
          <p className="nav-label admin-label">Admin tools</p>
          <NavButton active={view === 'upload'} icon="pi-upload" label="Bulk upload" onClick={() => setView('upload')} />
          <NavButton active={view === 'results'} icon="pi-chart-bar" label="View results" onClick={() => setView('results')} />
        </>}
        <div className="sidebar-footer"><Tag value={isAdmin ? 'ADMIN' : 'STUDENT'} severity={isAdmin ? 'warning' : 'info'} /><button className="logout-button" onClick={() => setRole(null)}><i className="pi pi-sign-out" /> Sign out</button></div>
      </aside>
      <section className="dashboard-content">
        <header className="topbar"><div><p className="eyebrow">{isAdmin ? 'Admin workspace' : 'Your learning space'}</p><h1>{pageTitle}</h1></div><div className="profile-chip"><span className="avatar">{isAdmin ? 'AD' : 'AL'}</span><span>{isAdmin ? 'Alex Davis' : 'Alex Learner'}</span><i className="pi pi-chevron-down" /></div></header>
        {view === 'overview' && <Overview isAdmin={isAdmin} setView={setView} />}
        {view === 'quizzes' && <Quizzes />}
        {view === 'upload' && isAdmin && <Upload fileName={fileName} setFileName={setFileName} />}
        {view === 'results' && isAdmin && <Results />}
      </section>
    </main>
  )
}

function AuthScreen({ authMode, setAuthMode, setRole }: { authMode: AuthMode; setAuthMode: (mode: AuthMode) => void; setRole: (role: Role) => void }) {
  return <main className="auth-layout"><section className="auth-intro"><div className="brand-mark"><i className="pi pi-sparkles" /> EduMCQ</div><div><p className="eyebrow">A calmer way to practice</p><h1>Turn every question into progress.</h1><p className="intro-copy">A focused learning workspace for students, teachers, and academic teams.</p></div><div className="trust-row"><i className="pi pi-shield" /> Role-based access built in</div></section><Card className="auth-card"><p className="eyebrow">Welcome back</p><h2>{authMode === 'login' ? 'Sign in to your workspace' : authMode === 'signup' ? 'Create your account' : 'Reset your password'}</h2><p className="muted">{authMode === 'forgot' ? 'We will send a secure reset link to your email.' : 'Use the demo controls below to preview each experience.'}</p>{authMode === 'signup' && <InputText className="full-input" placeholder="Full name" />}<InputText className="full-input" placeholder="Email address" type="email" />{authMode !== 'forgot' && <Password className="full-input" inputClassName="full-input" placeholder="Password" toggleMask feedback={false} />}<Button label={authMode === 'forgot' ? 'Send reset link' : authMode === 'signup' ? 'Create account' : 'Sign in'} icon="pi pi-arrow-right" iconPos="right" onClick={() => setRole('user')} /><div className="demo-actions"><Button label="Preview admin" icon="pi pi-briefcase" text onClick={() => setRole('admin')} /><Button label="Preview user" icon="pi pi-user" text onClick={() => setRole('user')} /></div><div className="auth-links">{authMode !== 'signup' && <button onClick={() => setAuthMode('signup')}>Create account</button>}{authMode !== 'forgot' && <button onClick={() => setAuthMode('forgot')}>Forgot password?</button>}{authMode !== 'login' && <button onClick={() => setAuthMode('login')}>Back to sign in</button>}</div></Card></main>
}

function NavButton({ active, icon, label, onClick }: { active: boolean; icon: string; label: string; onClick: () => void }) {
  return <button className={active ? 'nav-item active' : 'nav-item'} onClick={onClick}><i className={`pi ${icon}`} /> {label}</button>
}

function Overview({ isAdmin, setView }: { isAdmin: boolean; setView: (view: View) => void }) {
  return <><div className="stat-grid"><Card><span className="stat-icon blue"><i className="pi pi-book" /></span><p className="muted">Quizzes completed</p><strong>{isAdmin ? '24' : '18'}</strong><small>+12% this month</small></Card><Card><span className="stat-icon green"><i className="pi pi-chart-line" /></span><p className="muted">Average score</p><strong>{isAdmin ? '84%' : '78%'}</strong><small>+8% this month</small></Card><Card><span className="stat-icon amber"><i className="pi pi-clock" /></span><p className="muted">Study streak</p><strong>12 days</strong><small>Keep it going</small></Card></div><div className="section-heading"><div><p className="eyebrow">Keep moving</p><h2>Quick actions</h2></div></div><div className="action-grid"><button className="action-card" onClick={() => setView('quizzes')}><i className="pi pi-play-circle" /><strong>Start a quiz</strong><span>Practice your next topic</span></button>{isAdmin && <button className="action-card accent" onClick={() => setView('upload')}><i className="pi pi-file-import" /><strong>Import questions</strong><span>Upload an Excel workbook</span></button>}<button className="action-card" onClick={() => setView(isAdmin ? 'results' : 'quizzes')}><i className="pi pi-chart-pie" /><strong>{isAdmin ? 'Review results' : 'Review progress'}</strong><span>{isAdmin ? 'See class performance' : 'See your latest scores'}</span></button></div></>
}

function Quizzes() {
  return <div className="content-card"><div className="section-heading"><div><p className="eyebrow">Practice library</p><h2>Available quizzes</h2></div><Button label="Filter" icon="pi pi-filter" outlined /></div><div className="quiz-list">{['Physics fundamentals', 'Algebra checkpoint', 'Biology warm-up'].map((quiz, index) => <div className="quiz-row" key={quiz}><span className="quiz-number">0{index + 1}</span><div><strong>{quiz}</strong><span>{index + 2} topics · {12 + index * 4} questions</span></div><Tag value={index === 2 ? 'New' : 'Ready'} severity={index === 2 ? 'success' : 'info'} /><Button label="Start" icon="pi pi-arrow-right" text /></div>)}</div></div>
}

function Upload({ fileName, setFileName }: { fileName: string; setFileName: (name: string) => void }) {
  return <div className="content-card upload-card"><p className="eyebrow">Admin only</p><h2>Import your question bank</h2><p className="muted">Upload an .xlsx or .csv file to add questions in bulk. Existing questions will remain unchanged.</p><FileUpload mode="basic" name="questions" accept=".xlsx,.xls,.csv" chooseLabel={fileName || 'Choose Excel file'} customUpload onSelect={(event) => setFileName(event.files[0]?.name ?? '')} /><div className="upload-hint"><i className="pi pi-info-circle" /><span>Use columns: question, option_a, option_b, option_c, option_d, answer, topic.</span></div><Button label="Validate and import" icon="pi pi-check" disabled={!fileName} /></div>
}

function Results() {
  return <div className="content-card"><div className="section-heading"><div><p className="eyebrow">Admin only</p><h2>Quiz performance</h2></div><Button label="Export report" icon="pi pi-download" outlined /></div><DataTable value={results} stripedRows paginator rows={5}><Column field="quiz" header="Quiz" /><Column field="attempts" header="Attempts" /><Column field="average" header="Average score" /><Column field="status" header="Status" body={(row) => <Tag value={row.status} severity={row.status === 'Published' ? 'success' : 'warning'} />} /></DataTable></div>
}

export default App
