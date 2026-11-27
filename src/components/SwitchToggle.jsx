import React from 'react'

export function SwitchToggle({ checked, onChange, labelOn = 'Publicado', labelOff = 'Oculto', id }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      className="switch-btn"
      onClick={onChange}
    >
      <span className={`switch-track ${checked ? 'on' : ''}`}>
        <span className="switch-thumb" />
      </span>
      <span style={{ color: checked ? 'var(--emerald)' : 'var(--text-muted)' }}>
        {checked ? labelOn : labelOff}
      </span>
    </button>
  )
}

