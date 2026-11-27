import { X } from 'lucide-react'
import React, { useState } from 'react'
import { ACTIVITY_TYPES } from '../../data/initialData'

const EMPTY_ACTIVITY = {
  titulo: '',
  tipo: ACTIVITY_TYPES[0],
  fecha: '2026-12-15',
  hora: '2:30 p.m. – 5:30 p.m.',
  lugar: 'Patio Central del CETPRO',
  responsable: 'Coordinación Turno Tarde',
  descripcion: '',
  requiereRegistro: true,
  publicado: true,
  destacado: false,
}

export function ActivityEditorModal({ activity, onClose, onSave }) {
  const [form, setForm] = useState(() => (activity ? { ...activity } : EMPTY_ACTIVITY))
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.titulo.trim() || !form.fecha || !form.descripcion.trim()) {
      setError('Completa el título, fecha y descripción de la actividad.')
      return
    }
    onSave({
      id: activity?.id,
      titulo: form.titulo.trim(),
      tipo: form.tipo,
      fecha: form.fecha,
      hora: form.hora.trim(),
      lugar: form.lugar.trim(),
      responsable: form.responsable.trim(),
      descripcion: form.descripcion.trim(),
      requiereRegistro: Boolean(form.requiereRegistro),
      publicado: Boolean(form.publicado),
      destacado: Boolean(form.destacado),
    })
    onClose()
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 className="modal-title">
            {activity ? 'Editar Actividad CETPRO' : 'Nueva Actividad CETPRO'}
          </h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && (
              <div
                style={{
                  background: 'var(--danger-bg)',
                  color: 'var(--danger)',
                  padding: '0.65rem 0.9rem',
                  borderRadius: '10px',
                  marginBottom: '1rem',
                  fontSize: '0.86rem',
                  fontWeight: 600,
                }}
              >
                {error}
              </div>
            )}

            <div className="form-grid">
              <div className="form-field full">
                <label className="form-label" htmlFor="act-titulo">
                  Título de la actividad *
                </label>
                <input
                  id="act-titulo"
                  className="input"
                  value={form.titulo}
                  onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                  placeholder="Ej. Feria Productiva de Fin de Módulo"
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="act-tipo">
                  Tipo de actividad
                </label>
                <select
                  id="act-tipo"
                  className="select"
                  value={form.tipo}
                  onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                >
                  {ACTIVITY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="act-fecha">
                  Fecha *
                </label>
                <input
                  id="act-fecha"
                  type="date"
                  className="input"
                  value={form.fecha}
                  onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="act-hora">
                  Horario
                </label>
                <input
                  id="act-hora"
                  className="input"
                  value={form.hora}
                  onChange={(e) => setForm({ ...form, hora: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="act-lugar">
                  Lugar / Taller
                </label>
                <input
                  id="act-lugar"
                  className="input"
                  value={form.lugar}
                  onChange={(e) => setForm({ ...form, lugar: e.target.value })}
                />
              </div>

              <div className="form-field full">
                <label className="form-label" htmlFor="act-resp">
                  Responsable / Área organizadora
                </label>
                <input
                  id="act-resp"
                  className="input"
                  value={form.responsable}
                  onChange={(e) => setForm({ ...form, responsable: e.target.value })}
                />
              </div>

              <div className="form-field full">
                <label className="form-label" htmlFor="act-desc">
                  Descripción pública *
                </label>
                <textarea
                  id="act-desc"
                  className="textarea"
                  value={form.descripcion}
                  onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                />
              </div>

              <div className="form-field full" style={{ display: 'flex', flexDirection: 'row', gap: '1.25rem', flexWrap: 'wrap' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.88rem', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={form.publicado}
                    onChange={(e) => setForm({ ...form, publicado: e.target.checked })}
                  />
                  Publicar en el portal
                </label>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.88rem', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={form.requiereRegistro}
                    onChange={(e) => setForm({ ...form, requiereRegistro: e.target.checked })}
                  />
                  Permitir inscripción en línea
                </label>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.88rem', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={form.destacado}
                    onChange={(e) => setForm({ ...form, destacado: e.target.checked })}
                  />
                  Actividad destacada
                </label>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary">
              {activity ? 'Guardar cambios' : 'Crear actividad'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

