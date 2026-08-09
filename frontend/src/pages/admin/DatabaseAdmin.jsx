import { useEffect, useRef, useState } from 'react'
import DashboardLayout from '../../layouts/DashboardLayout'
import { dbAdminApi } from '../../services/api'

const QUICK_QUERIES = [
  { label: 'List Tables', sql: 'SHOW TABLES;' },
  { label: 'Current DB', sql: 'SELECT DATABASE();' },
  { label: 'List Properties', sql: 'SELECT * FROM property_details;' },
  { label: 'List Agents', sql: 'SELECT * FROM agent;' },
  { label: 'Available for Sale', sql: 'SELECT * FROM property_details p JOIN property_for_sale s USING(property_id) WHERE s.sale_date IS NULL;' },
  { label: 'Available for Rent', sql: 'SELECT * FROM property_details p JOIN property_for_rent r USING(property_id) WHERE r.start_date IS NULL;' },
  {
    label: 'Agent Report — Sales',
    sql: `SELECT agent_id, agent_name, property_id, sale_id, sale_date, sale_price, buyer_id, address, city, date_listed, year_of_construction, no_of_bedrooms
FROM (agent NATURAL JOIN property_for_sale) NATURAL JOIN property_details
WHERE sale_date IS NOT NULL;`
  },
  {
    label: 'Agent Report — Rentals',
    sql: `SELECT agent_id, agent_name, property_id, rental_id, start_date, end_date, rental_price, buyer_id, address, city, date_listed, year_of_construction, no_of_bedrooms
FROM (agent NATURAL JOIN property_for_rent) NATURAL JOIN property_details
WHERE start_date IS NOT NULL AND buyer_id IS NOT NULL;`
  },
  {
    label: 'Rent Report by Area',
    sql: `SELECT agent_id, agent_name, city, COUNT(*), SUM(rental_price)
FROM (agent NATURAL JOIN property_for_rent) NATURAL JOIN property_details
WHERE start_date IS NOT NULL AND buyer_id IS NOT NULL
GROUP BY city, agent_id;`
  },
  { label: 'Add Agent', sql: "INSERT INTO agent (agent_name, contact_no, email)\nVALUES ('Name', 'Mobile No.', 'Email');" },
  { label: 'Add Owner', sql: "INSERT INTO owner (owner_name, contact_no, email)\nVALUES ('Name', 'Mobile No.', 'Email');" },
  { label: 'Add Buyer', sql: "INSERT INTO buyer (buyer_name, contact_no, email)\nVALUES ('Name', 'Mobile No.', 'Email');" },
  { label: 'Add Property', sql: "CALL add_property('Address', 'City', CURDATE(), year_of_construction, bedrooms, size, owner_id, 'category', price, agent_id);" },
  { label: 'Buy Property', sql: 'CALL buy_property(property_id, buyer_id);' },
  { label: 'Rent Property', sql: 'CALL rent_property(rental_id, buyer_id);' },
  { label: 'End Rent', sql: 'CALL end_rent(rental_id);' },
  { label: 'Table Columns', sql: 'SHOW COLUMNS FROM table_name;' },
]

const SQL_KEYWORDS = [
  'SELECT', 'FROM', 'WHERE', 'LEFT JOIN', 'RIGHT JOIN', 'INNER JOIN', 'JOIN',
  'ON', 'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT', 'OFFSET',
  'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM',
  'AND', 'OR', 'NOT', 'IN', 'AS', 'DISTINCT'
]

function formatSQL(sql) {
  let result = sql.trim()
  SQL_KEYWORDS.forEach((kw) => {
    const re = new RegExp(`\\b${kw}\\b`, 'gi')
    result = result.replace(re, '\n' + kw.toUpperCase())
  })
  return result.replace(/\n{2,}/g, '\n').trim()
}

function exportCSV(columns, rows) {
  if (!rows.length) return
  const csvRows = [
    columns.join(','),
    ...rows.map((row) =>
      columns.map((col) => {
        const val = row[col]
        if (val === null || val === undefined) return ''
        const str = String(val)
        return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str
      }).join(',')
    )
  ]
  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `query-result-${Date.now()}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export default function DatabaseAdmin() {
  const [sql, setSql] = useState('')
  const [status, setStatus] = useState('connecting') // connecting | connected | offline
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState(null) // { type: 'select'|'update'|'error', ... }
  const [toast, setToast] = useState('')
  const textareaRef = useRef(null)
  const toastTimer = useRef(null)

  const showToast = (msg) => {
    setToast(msg)
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(''), 2800)
  }

  const checkConnection = async () => {
    setStatus('connecting')
    try {
      const res = await dbAdminApi.ping()
      setStatus(res.data?.status === 'ok' ? 'connected' : 'offline')
    } catch {
      setStatus('offline')
    }
  }

  useEffect(() => {
    checkConnection()
    const interval = setInterval(checkConnection, 30000)
    return () => clearInterval(interval)
  }, [])

  const runQuery = async () => {
    const trimmed = sql.trim()
    if (!trimmed) {
      showToast('Write a SQL query first')
      return
    }
    setRunning(true)
    setResult(null)
    try {
      const res = await dbAdminApi.query(trimmed)
      const data = res.data
      if (!data.success) {
        setResult({ type: 'error', message: data.message })
      } else if (data.columns && data.columns.length > 0) {
        setResult({ type: 'select', columns: data.columns, rows: data.rows, ms: data.executionTimeMs })
      } else {
        setResult({ type: 'update', message: data.message, ms: data.executionTimeMs })
      }
    } catch (err) {
      setResult({
        type: 'error',
        message: `Could not reach the backend: ${err.message}\nMake sure the Real Estate backend is running on port 8000.`
      })
    } finally {
      setRunning(false)
    }
  }

  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault()
      runQuery()
    }
    if (e.key === 'Tab') {
      e.preventDefault()
      const el = textareaRef.current
      const start = el.selectionStart
      const end = el.selectionEnd
      const next = sql.substring(0, start) + '    ' + sql.substring(end)
      setSql(next)
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + 4
      })
    }
  }

  const lineCount = sql.split('\n').length

  return (
    <DashboardLayout title="Database Admin" subtitle="Run SQL directly against the platform's live database.">
      <section className="card dbadmin-shell">
        <div className="dbadmin-topbar">
          <div className={`dbadmin-status dbadmin-status--${status}`}>
            <span className="dbadmin-dot" />
            {status === 'connecting' && 'Connecting…'}
            {status === 'connected' && 'Connected'}
            {status === 'offline' && 'Backend offline'}
          </div>
          <span className="muted small-text">Same database as the rest of EstateFlow — no extra servers required</span>
        </div>

        <div className="dbadmin-chips">
          {QUICK_QUERIES.map((q) => (
            <button
              key={q.label}
              className="chip"
              onClick={() => { setSql(q.sql); showToast('Query loaded — press Run') }}
              type="button"
            >
              {q.label}
            </button>
          ))}
        </div>

        <div className="dbadmin-grid">
          <div className="dbadmin-panel">
            <div className="dbadmin-panel-header">
              <span>SQL EDITOR</span>
              <div className="row gap-sm">
                <button className="btn btn-secondary btn-sm" type="button" onClick={() => { setSql(''); setResult(null) }}>✕ Clear</button>
                <button className="btn btn-secondary btn-sm" type="button" onClick={() => { setSql(formatSQL(sql)); showToast('SQL formatted') }}>⇄ Format</button>
              </div>
            </div>
            <div className="dbadmin-editor-wrap">
              <div className="dbadmin-line-numbers">
                {Array.from({ length: lineCount }, (_, i) => i + 1).join('\n')}
              </div>
              <textarea
                ref={textareaRef}
                className="dbadmin-editor"
                value={sql}
                onChange={(e) => setSql(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={'-- Write your SQL here\nSELECT * FROM property_details LIMIT 100;'}
                spellCheck={false}
                autoComplete="off"
              />
            </div>
            <div className="dbadmin-runbar">
              <span className="muted small-text"><kbd>Ctrl</kbd> + <kbd>Enter</kbd> to run</span>
              <button className="btn btn-primary" type="button" onClick={runQuery} disabled={running}>
                {running ? 'Running…' : '▶ Run Query'}
              </button>
            </div>
          </div>

          <div className="dbadmin-panel">
            <div className="dbadmin-panel-header">
              <span>RESULTS</span>
              {result?.type === 'select' && (
                <div className="row gap-sm">
                  <span className="muted small-text">{result.rows.length} row(s) · {result.ms}ms</span>
                  <button className="btn btn-secondary btn-sm" type="button" onClick={() => exportCSV(result.columns, result.rows)}>↓ CSV</button>
                </div>
              )}
            </div>

            <div className="dbadmin-results">
              {running && (
                <div className="empty-state">
                  <div className="dbadmin-spinner" />
                  <p className="small-text muted">Running query…</p>
                </div>
              )}

              {!running && !result && (
                <div className="empty-state">
                  <div className="empty-icon">◈</div>
                  <p>Run a query to see results here</p>
                </div>
              )}

              {!running && result?.type === 'error' && (
                <div className="alert error dbadmin-error">{result.message}</div>
              )}

              {!running && result?.type === 'update' && (
                <div className="dbadmin-update-result">
                  <div className="dbadmin-update-icon">✓</div>
                  <div>{result.message}</div>
                  <div className="muted small-text">{result.ms}ms</div>
                </div>
              )}

              {!running && result?.type === 'select' && (
                result.rows.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">◈</div>
                    <p>Query returned 0 rows</p>
                  </div>
                ) : (
                  <div className="table-wrap dbadmin-table-wrap">
                    <table>
                      <thead>
                        <tr>
                          {result.columns.map((c) => <th key={c}>{c}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {result.rows.map((row, i) => (
                          <tr key={i}>
                            {result.columns.map((c) => {
                              const val = row[c]
                              const isNull = val === null || val === undefined
                              return (
                                <td key={c} className={isNull ? 'dbadmin-null' : typeof val === 'number' ? 'dbadmin-num' : ''}>
                                  {isNull ? 'NULL' : String(val)}
                                </td>
                              )
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </section>

      {toast && <div className="dbadmin-toast">{toast}</div>}
    </DashboardLayout>
  )
}
