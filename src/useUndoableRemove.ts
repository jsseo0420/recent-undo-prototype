import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * 삭제를 '숨김'으로 처리하고, 일정 시간 안에는 되돌릴 수 있게 하는 훅.
 * - 연속으로 지우면 하나의 묶음(batch)으로 합쳐지고 타이머가 다시 시작됩니다.
 * - 되돌리면 묶음 전체가 원래 자리로 돌아옵니다(순서는 원본 배열 기준이라 그대로 유지).
 */
export function useUndoableRemove(durationMs: number) {
  const [hidden, setHidden] = useState<Set<string>>(new Set())
  const [batch, setBatch] = useState<string[]>([])
  const [batchKey, setBatchKey] = useState(0) // 타이머/진행바 재시작용
  const timer = useRef<number | undefined>(undefined)

  const clearTimer = () => window.clearTimeout(timer.current)

  const commit = useCallback(() => {
    clearTimer()
    setBatch([])
  }, [])

  const remove = useCallback(
    (id: string) => {
      setHidden((prev) => new Set(prev).add(id))
      setBatch((prev) => [...prev, id])
      setBatchKey((k) => k + 1)
      clearTimer()
      timer.current = window.setTimeout(commit, durationMs)
    },
    [commit, durationMs],
  )

  const undo = useCallback((): string[] => {
    clearTimer()
    const restored = batch
    setHidden((prev) => {
      const next = new Set(prev)
      restored.forEach((id) => next.delete(id))
      return next
    })
    setBatch([])
    return restored
  }, [batch])

  const reset = useCallback(() => {
    clearTimer()
    setHidden(new Set())
    setBatch([])
  }, [])

  useEffect(() => clearTimer, [])

  return { hidden, batch, batchKey, remove, undo, commit, reset }
}
