import { useState, useRef, useEffect } from 'react'
import { CheckSquare, Trash2, Plus, GripVertical } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'

export default function MiniTodo() {
  const todos      = useAppStore(s => s.todos)
  const addTodo    = useAppStore(s => s.addTodo)
  const toggleTodo = useAppStore(s => s.toggleTodo)
  const deleteTodo = useAppStore(s => s.deleteTodo)

  const [inputVal, setInputVal] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  function handleAdd() {
    const text = inputVal.trim()
    if (!text) return
    addTodo(text)
    setInputVal('')
    inputRef.current?.focus()
  }

  const pending   = todos.filter(t => !t.done).length
  const completed = todos.filter(t => t.done).length

  return (
    <div style={{
      background: 'var(--surface-2)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      padding: '14px 16px',
      display: 'flex', flexDirection: 'column', gap: 10,
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <CheckSquare size={15} style={{ color: 'var(--accent)' }} />
          <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>
            Mini To-Do
          </span>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <span style={{
            fontSize: 10, fontWeight: 600, padding: '2px 6px',
            borderRadius: 9999, background: 'var(--accent-glow)',
            color: 'var(--accent)',
          }}>
            {pending} pendientes
          </span>
          {completed > 0 && (
            <span style={{
              fontSize: 10, fontWeight: 600, padding: '2px 6px',
              borderRadius: 9999, background: 'var(--surface-4)',
              color: 'var(--text-faint)',
            }}>
              {completed} listas
            </span>
          )}
        </div>
      </div>

      {/* Input */}
      <div style={{ display: 'flex', gap: 6 }}>
        <input
          ref={inputRef}
          value={inputVal}
          onChange={e => setInputVal(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleAdd()}
          placeholder="Agregar tarea rápida…"
          style={{
            flex: 1,
            background: 'var(--surface-3)',
            border: '1px solid var(--border-2)',
            borderRadius: 'var(--radius-md)',
            padding: '7px 10px',
            fontSize: 12,
            color: 'var(--text)',
            outline: 'none',
            fontFamily: 'inherit',
            transition: 'border-color 120ms',
          }}
          onFocus={e  => (e.target.style.borderColor = 'var(--accent-dim)')}
          onBlur={e   => (e.target.style.borderColor = 'var(--border-2)')}
        />
        <button
          onClick={handleAdd}
          style={{
            background: 'var(--accent)', color: '#000',
            border: 'none', borderRadius: 'var(--radius-md)',
            padding: '7px 11px', cursor: 'pointer',
            display: 'flex', alignItems: 'center',
            transition: 'opacity 120ms',
          }}
          onMouseEnter={e => (e.currentTarget.style.opacity = '0.82')}
          onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
        >
          <Plus size={15} strokeWidth={2.5} />
        </button>
      </div>

      {/* Lista */}
      <ul style={{
        display: 'flex', flexDirection: 'column', gap: 2,
        maxHeight: 200, overflowY: 'auto',
        paddingRight: 2,
      }}>
        {todos.length === 0 ? (
          <li style={{
            textAlign: 'center', padding: '20px 0',
            color: 'var(--text-faint)', fontSize: 12,
          }}>
            ¡Todo al día! ✓
          </li>
        ) : (
          todos.map(todo => (
            <li
              key={todo.id}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '6px 6px',
                borderRadius: 'var(--radius-sm)',
                transition: 'background 100ms',
                cursor: 'default',
              }}
              onMouseEnter={e =>
                (e.currentTarget.style.background = 'var(--surface-3)')
              }
              onMouseLeave={e =>
                (e.currentTarget.style.background = 'transparent')
              }
            >
              {/* Checkbox */}
              <button
                onClick={() => toggleTodo(todo.id)}
                style={{
                  width: 15, height: 15, flexShrink: 0,
                  border: `1.5px solid ${todo.done ? 'var(--accent)' : 'var(--border-2)'}`,
                  borderRadius: 3,
                  background: todo.done ? 'var(--accent)' : 'transparent',
                  cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 120ms', padding: 0,
                }}
              >
                {todo.done && (
                  <svg width="9" height="7" viewBox="0 0 9 7" fill="none">
                    <path d="M1 3.5L3.5 6L8 1" stroke="#000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </button>

              {/* Texto */}
              <span style={{
                flex: 1, fontSize: 12,
                color: todo.done ? 'var(--text-faint)' : 'var(--text)',
                textDecoration: todo.done ? 'line-through' : 'none',
                transition: 'color 120ms',
              }}>
                {todo.text}
              </span>

              {/* Eliminar */}
              <button
                onClick={() => deleteTodo(todo.id)}
                style={{
                  color: 'var(--text-faint)', background: 'none',
                  border: 'none', cursor: 'pointer', padding: 2,
                  opacity: 0, transition: 'opacity 120ms, color 120ms',
                  display: 'flex',
                }}
                onMouseEnter={e => {
                  (e.currentTarget.style.color = 'var(--red)')
                  ;(e.currentTarget.style.opacity = '1')
                }}
                onMouseLeave={e => (e.currentTarget.style.opacity = '0')}
                className="todo-del"
              >
                <Trash2 size={11} />
              </button>
            </li>
          ))
        )}
      </ul>

      {/* Barra de progreso global */}
      {todos.length > 0 && (
        <div>
          <div style={{ height: 2, background: 'var(--surface-4)', borderRadius: 9999 }}>
            <div style={{
              height: '100%', borderRadius: 9999,
              width: `${Math.round((completed / todos.length) * 100)}%`,
              background: 'var(--accent)',
              transition: 'width 0.4s ease',
            }} />
          </div>
          <div style={{
            fontSize: 10, color: 'var(--text-faint)',
            textAlign: 'right', marginTop: 3,
          }}>
            {Math.round((completed / todos.length) * 100)}% completado
          </div>
        </div>
      )}

      {/* Hack para mostrar botón al hover */}
      <style>{`
        li:hover .todo-del { opacity: 1 !important; }
      `}</style>
    </div>
  )
}