import { X } from 'lucide-react'
import React, { useState } from 'react'
import { COURSE_CATEGORIES } from '../../data/initialData'

const EMPTY_COURSE = {
  titulo: '',
  categoria: COURSE_CATEGORIES[0],
  modulo: '',
  duracion: '240 horas (3 meses)',
  horario: 'Lun, Mié y Vie • 2:00 p.m. – 6:00 p.m.',
  docente: '',
  modalidad: 'Presencial — Taller CETPRO',
  cuposTotales: 20,
  costoMatricula: 'S/ 45.00',
  certificacion: 'Certificado Modular MINEDU',
  descripcion: '',
  temarioText: '',
  colorAcento: '#c84b31',
  publicado: true,
  destacado: false,
  inscripcionesAbiertas: true,
}

export function CourseEditorModal({ course, onClose, onSave }) {
  const [form, setForm] = useState(() =>
    course
      ? {
          ...course,
          temarioText: (course.temario || []).join('\n'),
        }
      : EMPTY_COURSE
  )
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.titulo.trim() || !form.docente.trim() || !form.descripcion.trim()) {
      setError('Completa el título, docente y descripción del curso.')
      return
    }

    const temario = form.temarioText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)

    onSave({
      id: course?.id,
      titulo: form.titulo.trim(),
      categoria: form.categoria,
      modulo: form.modulo.trim() || 'Módulo I',
      duracion: form.duracion.trim(),
      horario: form.horario.trim(),
      docente: form.docente.trim(),
      modalidad: form.modalidad.trim(),
      cuposTotales: Math.max(1, Number(form.cuposTotales) || 20),
      costoMatricula: form.costoMatricula.trim() || 'Gratuito',
      certificacion: form.certificacion.trim() || 'Certificado Modular',
      descripcion: form.descripcion.trim(),
      temario: temario.length > 0 ? temario : ['Sesiones prácticas en taller equipado'],
      colorAcento: form.colorAcento,
      publicado: Boolean(form.publicado),
      destacado: Boolean(form.destacado),
      inscripcionesAbiertas: Boolean(form.inscripcionesAbiertas),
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
          <h2 className="modal-title">{course ? 'Editar Curso CETPRO' : 'Nuevo Curso CETPRO'}</h2>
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
                <label className="form-label" htmlFor="cur-titulo">
                  Nombre del curso *
                </label>
                <input
                  id="cur-titulo"
                  className="input"
                  value={form.titulo}
                  onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                  placeholder="Ej. Diseño Gráfico Publicitario y Sublimación"
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="cur-cat">
                  Especialidad / Categoría
                </label>
                <select
                  id="cur-cat"
                  className="select"
                  value={form.categoria}
                  onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                >
                  {COURSE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="cur-mod">
                  Módulo formativo
                </label>
                <input
                  id="cur-mod"
                  className="input"
                  value={form.modulo}
                  onChange={(e) => setForm({ ...form, modulo: e.target.value })}
                  placeholder="Módulo I — Básico"
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="cur-docente">
                  Docente responsable *
                </label>
                <input
                  id="cur-docente"
                  className="input"
                  value={form.docente}
                  onChange={(e) => setForm({ ...form, docente: e.target.value })}
                  placeholder="Prof. Nombre Apellido"
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="cur-horario">
                  Horario (Turno Tarde)
                </label>
                <input
                  id="cur-horario"
                  className="input"
                  value={form.horario}
                  onChange={(e) => setForm({ ...form, horario: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="cur-dur">
                  Duración
                </label>
                <input
                  id="cur-dur"
                  className="input"
                  value={form.duracion}
                  onChange={(e) => setForm({ ...form, duracion: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="cur-mod2">
                  Modalidad / Ambiente
                </label>
                <input
                  id="cur-mod2"
                  className="input"
                  value={form.modalidad}
                  onChange={(e) => setForm({ ...form, modalidad: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="cur-cupos">
                  Cupos totales
                </label>
                <input
                  id="cur-cupos"
                  type="number"
                  min={1}
                  max={200}
                  className="input"
                  value={form.cuposTotales}
                  onChange={(e) => setForm({ ...form, cuposTotales: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="cur-costo">
                  Costo matrícula
                </label>
                <input
                  id="cur-costo"
                  className="input"
                  value={form.costoMatricula}
                  onChange={(e) => setForm({ ...form, costoMatricula: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="cur-cert">
                  Certificación
                </label>
                <input
                  id="cur-cert"
                  className="input"
                  value={form.certificacion}
                  onChange={(e) => setForm({ ...form, certificacion: e.target.value })}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="cur-color">
                  Color identificador
                </label>
                <input
                  id="cur-color"
                  type="color"
                  className="input"
                  style={{ height: '40px', padding: '0.2rem' }}
                  value={form.colorAcento}
                  onChange={(e) => setForm({ ...form, colorAcento: e.target.value })}
                />
              </div>

              <div className="form-field full">
                <label className="form-label" htmlFor="cur-desc">
                  Descripción pública *
                </label>
                <textarea
                  id="cur-desc"
                  className="textarea"
                  value={form.descripcion}
                  onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                  placeholder="Resume qué aprenderá el estudiante y su salida laboral..."
                />
              </div>

              <div className="form-field full">
                <label className="form-label" htmlFor="cur-temario">
                  Temario (un tema por línea)
                </label>
                <textarea
                  id="cur-temario"
                  className="textarea"
                  value={form.temarioText}
                  onChange={(e) => setForm({ ...form, temarioText: e.target.value })}
                  placeholder={'Tema 1\nTema 2\nTema 3'}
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
                    checked={form.inscripcionesAbiertas}
                    onChange={(e) =>
                      setForm({ ...form, inscripcionesAbiertas: e.target.checked })
                    }
                  />
                  Inscripciones abiertas
                </label>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.88rem', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={form.destacado}
                    onChange={(e) => setForm({ ...form, destacado: e.target.checked })}
                  />
                  Marcar como destacado
                </label>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary">
              {course ? 'Guardar cambios' : 'Crear curso'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

