import { useState } from 'react'
import { CATEGORY_TABS, INITIAL_STOCKS, type Stock } from './data'
import { useUndoableRemove } from './useUndoableRemove'

type Mode = 'before' | 'after'
const UNDO_MS = 5000
const LEAVE_MS = 220

export default function App() {
  const [mode, setMode] = useState<Mode>('after')
  const [leaving, setLeaving] = useState<Set<string>>(new Set())
  const [flash, setFlash] = useState<Set<string>>(new Set())
  const [stats, setStats] = useState({ removed: 0, restored: 0 })
  const { hidden, batch, batchKey, remove, undo, commit, reset } = useUndoableRemove(UNDO_MS)

  const visible = INITIAL_STOCKS.filter((s) => !hidden.has(s.id))
  const batchStocks = batch
    .map((id) => INITIAL_STOCKS.find((s) => s.id === id))
    .filter((s): s is Stock => Boolean(s))

  const handleRemove = (id: string) => {
    setLeaving((prev) => new Set(prev).add(id))
    window.setTimeout(() => {
      setLeaving((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
      remove(id)
      // 개선 전: 되돌릴 기회 없이 즉시 확정
      if (mode === 'before') commit()
      setStats((s) => ({ ...s, removed: s.removed + 1 }))
    }, LEAVE_MS)
  }

  const handleUndo = () => {
    const restored = undo()
    setStats((s) => ({ ...s, restored: s.restored + restored.length }))
    setFlash(new Set(restored))
    window.setTimeout(() => setFlash(new Set()), 1200)
  }

  const resetAll = () => {
    reset()
    setLeaving(new Set())
    setFlash(new Set())
    setStats({ removed: 0, restored: 0 })
  }

  const switchMode = (m: Mode) => {
    setMode(m)
    resetAll()
  }

  const undoRate = stats.removed ? Math.round((stats.restored / stats.removed) * 100) : 0

  return (
    <div className="page">
      <header className="page-header">
        <p className="disclaimer">
          토스증권과 관계없는 개인 제작 컨셉 프로토타입입니다. 로고·시세는 모두 가상 데이터입니다.
        </p>
        <h1>‘최근 본’ 종목, 실수로 지워도 되돌릴 수 있게</h1>
        <div className="controls">
          <div className="segmented" role="tablist" aria-label="버전 비교">
            <button role="tab" aria-selected={mode === 'before'} onClick={() => switchMode('before')}>
              개선 전
            </button>
            <button role="tab" aria-selected={mode === 'after'} onClick={() => switchMode('after')}>
              개선 후
            </button>
          </div>
          <button className="ghost" onClick={resetAll}>
            처음부터 다시
          </button>
        </div>
      </header>

      <main className="stage">
        <div className="phone" aria-label="앱 화면 미리보기">
          <div className="statusbar">
            <span>11:05</span>
            <span className="status-icons">●●● 41</span>
          </div>

          <div className="screen">
            <div className="topbar">
              <span className="icon" aria-hidden>⌕</span>
              <span className="icon" aria-hidden>☰</span>
            </div>

            <div className="title-row">
              <h2>관심</h2>
              <span className="index">
                러셀 2000 선물 <b>2,718.30</b> <em>-0.03%</em>
              </span>
            </div>

            <div className="chips">
              {CATEGORY_TABS.map((t, i) => (
                <span key={t} className={i === 0 ? 'chip active' : 'chip'}>
                  {t}
                </span>
              ))}
            </div>

            <div className="list-head">
              <span>표로 자세히보기 ›</span>
              <span>편집</span>
            </div>

            <ul className="list">
              {visible.map((s) => (
                <li
                  key={s.id}
                  className={[
                    'row',
                    leaving.has(s.id) ? 'leaving' : '',
                    flash.has(s.id) ? 'flash' : '',
                  ].join(' ')}
                >
                  <span className="logo" style={{ background: s.color }} aria-hidden>
                    {s.initial}
                    {s.overseas && <span className="flag">US</span>}
                  </span>
                  <span className="name">{s.name}</span>
                  <span className="quote">
                    <span className={s.change >= 0 ? 'chg up' : 'chg down'}>
                      {s.change >= 0 ? '+' : ''}
                      {s.change.toFixed(1)}%
                    </span>
                    <span className="price">{s.price}</span>
                  </span>
                  <button
                    className="remove"
                    aria-label={`${s.name} 최근 본에서 삭제`}
                    onClick={() => handleRemove(s.id)}
                    disabled={leaving.has(s.id)}
                  >
                    ✕
                  </button>
                </li>
              ))}
              {visible.length === 0 && <li className="empty">최근 본 종목이 없어요</li>}
            </ul>
          </div>

          {mode === 'after' && batchStocks.length > 0 && (
            <div className="snackbar" role="status" aria-live="polite" key={batchKey}>
              <div className="snack-text">
                <strong>최근 본에서 삭제했어요</strong>
                <span>
                  {batchStocks[batchStocks.length - 1].name}
                  {batchStocks.length > 1 && ` 외 ${batchStocks.length - 1}개`}
                </span>
              </div>
              <button className="undo" onClick={handleUndo}>
                되돌리기
              </button>
              <span className="progress" style={{ animationDuration: `${UNDO_MS}ms` }} />
            </div>
          )}

          <nav className="tabbar" aria-hidden>
            <span>증권</span>
            <span className="on">관심</span>
            <span>발견</span>
            <span>시장</span>
          </nav>
        </div>

        <aside className="notes">
          {mode === 'before' ? (
            <>
              <h3>지금은</h3>
              <p>
                ✕를 누르면 종목이 <b>바로 사라지고 되돌릴 수 없어요.</b> ✕ 버튼이 등락률 바로 옆에 있어서 스크롤하거나
                종목을 누르려다 잘못 눌리기 쉽습니다.
              </p>
              <p>지운 종목을 다시 보려면 검색해서 상세 화면에 다시 들어가야 해요.</p>
            </>
          ) : (
            <>
              <h3>바꾼 점</h3>
              <ul>
                <li>삭제하면 하단에 <b>5초 동안 ‘되돌리기’</b>가 떠요.</li>
                <li>연속으로 지우면 한 번에 묶어서 <b>모두 원래 자리로</b> 돌려놓아요.</li>
                <li>새로 지울 때마다 5초가 다시 시작돼요.</li>
                <li>확인 창은 띄우지 않아요. 일부러 지우는 사용자의 흐름은 그대로 둡니다.</li>
              </ul>
            </>
          )}

          <h3>이 화면에서 측정하는 값</h3>
          <dl className="stats">
            <div>
              <dt>삭제</dt>
              <dd>{stats.removed}</dd>
            </div>
            <div>
              <dt>되돌리기</dt>
              <dd>{stats.restored}</dd>
            </div>
            <div>
              <dt>되돌린 비율</dt>
              <dd>{undoRate}%</dd>
            </div>
          </dl>
          <p className="hint">
            실제 서비스에서 ‘되돌린 비율’이 곧 실수로 지운 비율의 추정치예요. 높게 나오면 ✕의 위치나 크기도 손볼
            차례입니다.
          </p>
        </aside>
      </main>
    </div>
  )
}
