// ── Sidebar navigation ──────────────────────
const pages = {
  analyzer: { el: document.getElementById('page-analyzer'), label: 'Code Analyzer' },
  paradox:  { el: document.getElementById('page-paradox'),  label: 'The Paradox' },
  proof:    { el: document.getElementById('page-proof'),    label: "Turing's Proof" }
}

document.querySelectorAll('.sn-item').forEach(item => {
  item.addEventListener('click', () => {
    const target = item.dataset.page
    document.querySelectorAll('.sn-item').forEach(i => i.classList.remove('active'))
    Object.values(pages).forEach(p => p.el.classList.remove('active'))
    item.classList.add('active')
    pages[target].el.classList.add('active')
    document.getElementById('bc-current').textContent = pages[target].label
  })
})

// ── Status pill ──────────────────────────────
function setStatus(state, text) {
  document.getElementById('status-pill').className = 'status-pill ' + (state || '')
  document.getElementById('status-text').textContent = text
}

// ── Program data ─────────────────────────────
const programs = [
  {
    id: 'counter', name: 'counter.py', verdict: 'halts',
    code: `for i in range(10):\n    print(i)`,
    tag: 'finite loop',
    trace: ['start', 'i=0', 'i=1', 'i=2', '...', 'i=9', 'exit()'],
    termLines: [
      { cls: 'dim',   text: '$ HALT_ANALYZER counter.py' },
      { cls: 'muted', text: 'Scanning control flow...' },
      { cls: 'muted', text: 'Detected: bounded for-loop  (range 0..9)' },
      { cls: 'muted', text: 'No unbounded recursion or infinite loops.' },
      { cls: 'ok',    text: '✓ VERDICT: HALTS' },
      { cls: 'ok',    text: '  Terminates after exactly 10 iterations.' }
    ]
  },
  {
    id: 'fibonacci', name: 'fibonacci.py', verdict: 'halts',
    code: `a, b = 0, 1\nfor _ in range(20):\n    a, b = b, a+b\nprint(a)`,
    tag: 'bounded iteration',
    trace: ['start', 'a=0,b=1', 'a=1,b=1', 'a=1,b=2', '...', 'a=6765', 'exit()'],
    termLines: [
      { cls: 'dim',   text: '$ HALT_ANALYZER fibonacci.py' },
      { cls: 'muted', text: 'Scanning control flow...' },
      { cls: 'muted', text: 'Detected: bounded for-loop  (range 0..19)' },
      { cls: 'muted', text: 'All variable assignments are finite.' },
      { cls: 'ok',    text: '✓ VERDICT: HALTS' },
      { cls: 'ok',    text: '  Terminates after 20 steps. Output: 6765.' }
    ]
  },
  {
    id: 'infinite', name: 'infinite.py', verdict: 'loops',
    code: `while True:\n    print("running...")`,
    tag: 'infinite loop',
    trace: ['start', 'loop↻', 'loop↻', 'loop↻', 'loop↻', '∞'],
    termLines: [
      { cls: 'dim',   text: '$ HALT_ANALYZER infinite.py' },
      { cls: 'muted', text: 'Scanning control flow...' },
      { cls: 'muted', text: 'Detected: while True  (no break/return)' },
      { cls: 'muted', text: 'Loop condition is statically True.' },
      { cls: 'err',   text: '✗ VERDICT: LOOPS' },
      { cls: 'err',   text: '  Unconditional infinite loop detected.' }
    ]
  },
  {
    id: 'collatz', name: 'collatz.py', verdict: 'unknown',
    code: `n = int(input())\nwhile n != 1:\n    if n % 2 == 0:\n        n = n // 2\n    else:\n        n = 3*n + 1`,
    tag: 'open conjecture',
    trace: ['n=6', 'n=3', 'n=10', 'n=5', 'n=16', '...', '???'],
    termLines: [
      { cls: 'dim',   text: '$ HALT_ANALYZER collatz.py' },
      { cls: 'muted', text: 'Scanning control flow...' },
      { cls: 'muted', text: 'Detected: unbounded while-loop' },
      { cls: 'warn',  text: '⚠ Loop termination depends on unproven math.' },
      { cls: 'warn',  text: '? VERDICT: UNKNOWN' },
      { cls: 'warn',  text: '  Collatz conjecture — undecided since 1937.' }
    ]
  },
  {
    id: 'paradox', name: 'paradox.py', verdict: 'paradox',
    paradoxCard: true,
    code: `if HALT_ANALYZER(paradox,\n        paradox) == "HALTS":\n    loop_forever()`,
    tag: '⚠ self-referential',
    trace: ['call', 'HALT?', 'loop?', 'halt?', '☠', '☠'],
    termLines: [
      { cls: 'dim',     text: '$ HALT_ANALYZER paradox.py paradox.py' },
      { cls: 'muted',   text: 'Scanning control flow...' },
      { cls: 'muted',   text: 'Detected: self-referential call.' },
      { cls: 'special', text: 'Assuming HALTS → program loops. Contradiction.' },
      { cls: 'special', text: 'Assuming LOOPS → program halts. Contradiction.' },
      { cls: 'special', text: '∞ VERDICT: PARADOX — no valid answer exists.' }
    ]
  }
]

// ── Render cards ─────────────────────────────
let selectedProgram = null

function renderCards() {
  const grid = document.getElementById('program-grid')
  grid.innerHTML = ''
  programs.forEach(prog => {
    const card = document.createElement('div')
    card.className = 'prog-card' + (prog.paradoxCard ? ' paradox-card' : '')
    card.dataset.id = prog.id
    card.innerHTML = `
      <div class="card-top">
        <span class="card-name">${prog.name}</span>
        <span class="badge badge-${prog.verdict}">${prog.verdict.toUpperCase()}</span>
      </div>
      <pre class="card-code">${prog.code}</pre>
      <div class="card-footer">
        <span class="card-tag">${prog.tag}</span>
      </div>
    `
    card.addEventListener('click', () => selectProgram(prog.id))
    grid.appendChild(card)
  })
}

function selectProgram(id) {
  selectedProgram = programs.find(p => p.id === id)
  document.querySelectorAll('.prog-card').forEach(c => {
    c.classList.toggle('selected', c.dataset.id === id)
  })
  document.getElementById('run-hint').textContent = selectedProgram.name + ' selected'
  document.getElementById('run-btn').disabled = false
  resetTerminal()
}

function resetTerminal() {
  document.getElementById('terminal').className = 'terminal'
  document.getElementById('terminal-mode').textContent = 'idle'
  document.getElementById('terminal-body').innerHTML = `
    <div class="term-line dim">$ HALT_ANALYZER &lt;program&gt;</div>
    <div class="term-line muted">Waiting for input...</div>
  `
  setStatus('', 'Ready')
}

renderCards()

// ── Run analyzer ─────────────────────────────
document.getElementById('run-btn').addEventListener('click', runAnalyzer)
document.getElementById('clear-btn').addEventListener('click', resetTerminal)

document.addEventListener('keydown', e => {
  if (e.code === 'Space' && !document.getElementById('run-btn').disabled &&
      document.getElementById('page-analyzer').classList.contains('active')) {
    e.preventDefault()
    runAnalyzer()
  }
  if (e.code === 'Escape') resetTerminal()
})

function runAnalyzer() {
  if (!selectedProgram) return
  const btn      = document.getElementById('run-btn')
  const terminal = document.getElementById('terminal')
  const body     = document.getElementById('terminal-body')
  const mode     = document.getElementById('terminal-mode')
  const prog     = selectedProgram

  btn.disabled = true
  terminal.className = 'terminal active'
  mode.textContent = 'analyzing'
  setStatus('running', 'Analyzing...')

  body.innerHTML = `
    <div class="term-line dim">$ HALT_ANALYZER ${prog.name}</div>
    <div class="term-line muted">Initializing...<span class="term-cursor"></span></div>
  `

  prog.termLines.forEach((line, i) => {
    setTimeout(() => {
      body.querySelectorAll('.term-cursor').forEach(c => c.remove())
      const div = document.createElement('div')
      div.className = 'term-line ' + line.cls
      div.textContent = line.text
      if (i < prog.termLines.length - 1) {
        div.innerHTML = line.text + '<span class="term-cursor"></span>'
      }
      body.appendChild(div)
      if (i === prog.termLines.length - 1) {
        setTimeout(() => {
          terminal.className = 'terminal result-' + prog.verdict
          mode.textContent = prog.verdict
          setStatus(prog.verdict, prog.verdict.toUpperCase())
          btn.disabled = false
          renderTrace(prog)
        }, 200)
      }
    }, 300 + i * 380)
  })
}

function renderTrace(prog) {
  const body = document.getElementById('terminal-body')
  const row = document.createElement('div')
  row.className = 'trace-row'
  prog.trace.forEach((step, i) => {
    const cell = document.createElement('div')
    cell.className = 'trace-cell'
    cell.textContent = step
    row.appendChild(cell)
    setTimeout(() => {
      cell.classList.add('show')
      if (i === prog.trace.length - 1) cell.classList.add('trace-' + prog.verdict)
    }, 80 * i)
  })
  body.appendChild(row)
}

// ── Paradox page ─────────────────────────────
function triggerParadox(choice) {
  const reveal   = document.getElementById('paradox-reveal')
  const resetBtn = document.getElementById('paradox-reset')

  document.querySelectorAll('.case-btn').forEach(b => b.disabled = true)
  document.getElementById('pfb-build').classList.add('highlighted')

  reveal.innerHTML = choice === 'halts' ? `
    <div class="reveal-title">✗ Contradiction — Case A</div>
    <div class="reveal-body">HALT_ANALYZER predicted <span class="halts-hl">PARADOX(PARADOX) → HALTS</span>.

By construction, PARADOX then calls <span class="loops-hl">loop_forever()</span>.

So PARADOX does not halt — but HALT_ANALYZER said it does.
→ HALT_ANALYZER was <span class="wrong-hl">wrong</span>.</div>
  ` : `
    <div class="reveal-title">✗ Contradiction — Case B</div>
    <div class="reveal-body">HALT_ANALYZER predicted <span class="loops-hl">PARADOX(PARADOX) → LOOPS</span>.

By construction, PARADOX then calls <span class="halts-hl">halt_immediately()</span>.

So PARADOX does halt — but HALT_ANALYZER said it loops.
→ HALT_ANALYZER was <span class="wrong-hl">wrong again</span>.</div>
  `

  reveal.classList.remove('hidden')
  resetBtn.classList.remove('hidden')
  setTimeout(() => reveal.classList.add('visible'), 40)
}

function resetParadox() {
  document.querySelectorAll('.case-btn').forEach(b => b.disabled = false)
  document.getElementById('pfb-build').classList.remove('highlighted')
  const reveal = document.getElementById('paradox-reveal')
  reveal.classList.remove('visible')
  setTimeout(() => reveal.classList.add('hidden'), 400)
  document.getElementById('paradox-reset').classList.add('hidden')
}

// ── Proof stepper ─────────────────────────────
const proofSteps = [
  {
    title: 'Assume the analyzer exists',
    body: `Suppose we have a function HALT_ANALYZER(P, I) that always correctly decides whether program P halts on input I.

We assume it is perfect — no exceptions, no edge cases. It works for every possible program and every possible input.`
  },
  {
    title: 'Build an adversary program',
    body: `Using HALT_ANALYZER, we construct a new program called PARADOX(P):

  if HALT_ANALYZER(P, P) == "HALTS":
      loop_forever()
  else:
      halt_immediately()

PARADOX always does the exact opposite of what HALT_ANALYZER predicts.`
  },
  {
    title: 'Ask the key question',
    body: `Now we run PARADOX with itself as input:

  PARADOX(PARADOX)

HALT_ANALYZER must give some answer — it is supposed to be perfect.
It must say either HALTS or LOOPS.`
  },
  {
    title: 'Case A leads to contradiction',
    body: `Suppose HALT_ANALYZER(PARADOX, PARADOX) == "HALTS".

Then by definition, PARADOX will call loop_forever().
But that means it does not halt.
HALT_ANALYZER said it halts — contradiction.`
  },
  {
    title: 'Case B also leads to contradiction',
    body: `Suppose HALT_ANALYZER(PARADOX, PARADOX) == "LOOPS".

Then by definition, PARADOX will call halt_immediately().
But that means it does halt.
HALT_ANALYZER said it loops — contradiction again.`
  },
  {
    title: 'Conclusion — undecidable',
    body: `Both possible answers for HALT_ANALYZER lead to a contradiction.

Therefore our original assumption was false.
No perfect HALT_ANALYZER can exist.

The Halting Problem is undecidable — no algorithm can correctly
determine whether an arbitrary program halts for all possible inputs.

Proven by Alan Turing in 1936, before modern computers existed.`
  }
]

const tocTitles = ['Assume exists', 'Build adversary', 'Key question', 'Case A', 'Case B', 'Conclusion']
let currentStep = 0

function renderProof() {
  const step = proofSteps[currentStep]
  document.getElementById('proof-card').innerHTML = `
    <div class="proof-step-tag">Step ${currentStep + 1} of ${proofSteps.length}</div>
    <div class="proof-step-title">${step.title}</div>
    <pre class="proof-step-body">${step.body}</pre>
    <div class="proof-dots">
      ${proofSteps.map((_, i) => `
        <div class="proof-dot ${i < currentStep ? 'past' : i === currentStep ? 'active' : 'future'}"></div>
      `).join('')}
    </div>
  `
  document.getElementById('step-counter').textContent = `${currentStep + 1} / ${proofSteps.length}`
  document.getElementById('prev-btn').disabled = currentStep === 0
  const nextBtn = document.getElementById('next-btn')
  nextBtn.textContent = currentStep === proofSteps.length - 1 ? 'Done ✓' : 'Next →'
  nextBtn.disabled = currentStep === proofSteps.length - 1
  renderToc()
}

function renderToc() {
  document.getElementById('proof-toc').innerHTML = tocTitles.map((label, i) => `
    <div class="toc-item ${i < currentStep ? 'done' : i === currentStep ? 'active' : ''}"
         onclick="goToStep(${i})">
      <span class="toc-num">${String(i+1).padStart(2,'0')}</span>
      <span class="toc-label">${label}</span>
    </div>
  `).join('')
}

function goToStep(n) { currentStep = n; renderProof() }

document.getElementById('prev-btn').addEventListener('click', () => { if (currentStep > 0) { currentStep--; renderProof() } })
document.getElementById('next-btn').addEventListener('click', () => { if (currentStep < proofSteps.length - 1) { currentStep++; renderProof() } })

renderProof()