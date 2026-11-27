import { CheckCircle2, ClipboardCheck, X } from 'lucide-react'
import React, { useState } from 'react'

export function EnrollmentModal({
  isOpen,
  initialTarget,
  courses,
  activities,
  onClose,
  onSubmitEnrollment,
}) {
  const publishedCourses = courses.filter((c) => c.publicado && c.inscripcionesAbiertas)
  const publishedActivities = activities.filter((a) => a.publicado && a.requiereRegistro)

  const [form, setForm] = useState({
    tipo: initialTarget?.tipo || 'curso',
    cursoId: initialTarget?.cursoId || publishedCourses[0]?.id || '',
    actividadId: initialTarget?.actividadId || publishedActivities[0]?.id || '',
    nombres: '',
    apellidos: '',
    dni: '',
    telefono: '',
    correo: '',
    distrito: '',
    turnoPreferido: 'Turno Tarde (1:30 p.m. – 6:30 p.m.)',
    experiencia: '',
  })
  const [errors, setErrors] = useState({})
  const [createdRecord, setCreatedRecord] = useState(null)

  if (!isOpen) return null

  const validate = () => {
    const next = {}
    if (form.tipo === 'curso' && !form.cursoId) {
      next.cursoId = 'Selecciona un curso disponible.'
    }
    if (form.tipo === 'actividad' && !form.actividadId) {
      next.actividadId = 'Selecciona una actividad disponible.'
    }
    if (!form.nombres.trim()) next.nombres = 'Ingresa tus nombres.'
    if (!form.apellidos.trim()) next.apellidos = 'Ingresa tus apellidos.'
    if (!/^\d{8}$/.test(form.dni.trim())) next.dni = 'Ingresa un DNI válido de 8 dígitos.'
    if (!/^\d{9}$/.test(form.telefono.trim())) {
      next.telefono = 'Ingresa un celular / WhatsApp de 9 dígitos.'
    }
    if (form.correo.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.correo.trim())) {
      next.correo = 'El correo no tiene un formato válido.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return
    const record = onSubmitEnrollment({
      ...form,
      cursoId: form.tipo === 'curso' ? form.cursoId : '',
      actividadId: form.tipo === 'actividad' ? form.actividadId : '',
      nombres: form.nombres.trim(),
      apellidos: form.apellidos.trim(),
      dni: form.dni.trim(),
      telefono: form.telefono.trim(),
      correo: form.correo.trim(),
      distrito: form.distrito.trim(),
      experiencia: form.experiencia.trim(),
      estado: 'Pendiente',
    })
    setCreatedRecord(record)
  }

  const targetTitle =
    createdRecord?.tipo === 'actividad'
      ? activities.find((a) => a.id === createdRecord.actividadId)?.titulo
      : courses.find((c) => c.id === createdRecord?.cursoId)?.titulo

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="enrollment-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <ClipboardCheck size={20} color="var(--accent)" />
            <h2 id="enrollment-modal-title" className="modal-title">
              {createdRecord ? 'Inscripción Registrada' : 'Ficha de Inscripción — Turno Tarde'}
            </h2>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            aria-label="Cerrar formulario"
          >
            <X size={18} />
          </button>
        </div>

        {createdRecord ? (
          <>
            <div className="modal-body" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
              <CheckCircle2 size={52} color="var(--emerald)" style={{ marginBottom: '0.75rem' }} />
              <h3 style={{ margin: '0 0 0.4rem', color: 'var(--navy)' }}>
                ¡Tu solicitud fue enviada al CMS del CETPRO!
              </h3>
              <p style={{ margin: '0 0 1.25rem', color: 'var(--text-muted)' }}>
                Conserva tu código de seguimiento. Secretaría revisará tus datos para aprobar tu vacante.
              </p>

              <div
                style={{
                  background: 'var(--surface-alt)',
                  border: '1px solid var(--border)',
                  borderRadius: '14px',
                  padding: '1rem',
                  display: 'grid',
                  gap: '0.45rem',
                  textAlign: 'left',
                  maxWidth: '460px',
                  margin: '0 auto',
                }}
              >
                <div>
                  <strong>Código de ficha:</strong>{' '}
                  <span className="badge badge-info">{createdRecord.codigo}</span>
                </div>
                <div>
                  <strong>Postulante:</strong> {createdRecord.nombres} {createdRecord.apellidos} (DNI{' '}
                  {createdRecord.dni})
                </div>
                <div>
                  <strong>Programa / Actividad:</strong> {targetTitle || 'Registrado'}
                </div>
                <div>
                  <strong>Estado inicial:</strong>{' '}
                  <span className="badge badge-warn">{createdRecord.estado}</span>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-navy" onClick={onClose}>
                Listo, volver al portal
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label" htmlFor="ins-tipo">
                    Tipo de inscripción
                  </label>
                  <select
                    id="ins-tipo"
                    className="select"
                    value={form.tipo}
                    onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                  >
                    <option value="curso">Curso Modular CETPRO</option>
                    <option value="actividad">Actividad / Taller Abierto</option>
                  </select>
                </div>

                {form.tipo === 'curso' ? (
                  <div className="form-field">
                    <label className="form-label" htmlFor="ins-curso">
                      Curso seleccionado *
                    </label>
                    <select
                      id="ins-curso"
                      className="select"
                      value={form.cursoId}
                      onChange={(e) => setForm({ ...form, cursoId: e.target.value })}
                    >
                      {publishedCourses.length === 0 && (
                        <option value="">No hay cursos con matrícula abierta</option>
                      )}
                      {publishedCourses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.titulo}
                        </option>
                      ))}
                    </select>
                    {errors.cursoId && <span className="form-error">{errors.cursoId}</span>}
                  </div>
                ) : (
                  <div className="form-field">
                    <label className="form-label" htmlFor="ins-actividad">
                      Actividad seleccionada *
                    </label>
                    <select
                      id="ins-actividad"
                      className="select"
                      value={form.actividadId}
                      onChange={(e) => setForm({ ...form, actividadId: e.target.value })}
                    >
                      {publishedActivities.length === 0 && (
                        <option value="">No hay actividades con registro abierto</option>
                      )}
                      {publishedActivities.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.titulo}
                        </option>
                      ))}
                    </select>
                    {errors.actividadId && <span className="form-error">{errors.actividadId}</span>}
                  </div>
                )}

                <div className="form-field">
                  <label className="form-label" htmlFor="ins-nombres">
                    Nombres *
                  </label>
                  <input
                    id="ins-nombres"
                    className="input"
                    placeholder="Ej. María José"
                    value={form.nombres}
                    onChange={(e) => setForm({ ...form, nombres: e.target.value })}
                  />
                  {errors.nombres && <span className="form-error">{errors.nombres}</span>}
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="ins-apellidos">
                    Apellidos *
                  </label>
                  <input
                    id="ins-apellidos"
                    className="input"
                    placeholder="Ej. Quispe Flores"
                    value={form.apellidos}
                    onChange={(e) => setForm({ ...form, apellidos: e.target.value })}
                  />
                  {errors.apellidos && <span className="form-error">{errors.apellidos}</span>}
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="ins-dni">
                    DNI (8 dígitos) *
                  </label>
                  <input
                    id="ins-dni"
                    className="input"
                    maxLength={8}
                    placeholder="74829103"
                    value={form.dni}
                    onChange={(e) => setForm({ ...form, dni: e.target.value.replace(/\D/g, '') })}
                  />
                  {errors.dni && <span className="form-error">{errors.dni}</span>}
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="ins-tel">
                    Celular / WhatsApp *
                  </label>
                  <input
                    id="ins-tel"
                    className="input"
                    maxLength={9}
                    placeholder="987654321"
                    value={form.telefono}
                    onChange={(e) =>
                      setForm({ ...form, telefono: e.target.value.replace(/\D/g, '') })
                    }
                  />
                  {errors.telefono && <span className="form-error">{errors.telefono}</span>}
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="ins-correo">
                    Correo electrónico
                  </label>
                  <input
                    id="ins-correo"
                    type="email"
                    className="input"
                    placeholder="postulante@correo.pe"
                    value={form.correo}
                    onChange={(e) => setForm({ ...form, correo: e.target.value })}
                  />
                  {errors.correo && <span className="form-error">{errors.correo}</span>}
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="ins-distrito">
                    Distrito de residencia
                  </label>
                  <input
                    id="ins-distrito"
                    className="input"
                    placeholder="Ej. San Juan de Lurigancho"
                    value={form.distrito}
                    onChange={(e) => setForm({ ...form, distrito: e.target.value })}
                  />
                </div>

                <div className="form-field full">
                  <label className="form-label" htmlFor="ins-exp">
                    Conocimiento previo o comentario
                  </label>
                  <textarea
                    id="ins-exp"
                    className="textarea"
                    placeholder="Cuéntanos brevemente si tienes experiencia previa o alguna consulta..."
                    value={form.experiencia}
                    onChange={(e) => setForm({ ...form, experiencia: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-outline" onClick={onClose}>
                Cancelar
              </button>
              <button type="submit" className="btn btn-primary">
                Enviar inscripción
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

