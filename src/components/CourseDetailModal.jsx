import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Users,
  X,
} from 'lucide-react'
import React from 'react'

export function CourseDetailModal({
  course,
  metrics,
  registrationOpen,
  onClose,
  onEnroll,
}) {
  if (!course) return null

  const canEnroll =
    registrationOpen && course.inscripcionesAbiertas && metrics.disponibles > 0

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="course-detail-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <span className="badge badge-cat">{course.categoria}</span>
            <h2 id="course-detail-title" className="modal-title" style={{ marginTop: '0.35rem' }}>
              {course.titulo}
            </h2>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onClose}
            aria-label="Cerrar detalle"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body" style={{ display: 'grid', gap: '1.15rem' }}>
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>{course.descripcion}</p>

          <div className="meta-list">
            <div className="meta-item">
              <BookOpen size={15} />
              <strong>Módulo:</strong> {course.modulo}
            </div>
            <div className="meta-item">
              <Clock size={15} />
              <strong>Horario:</strong> {course.horario} ({course.duracion})
            </div>
            <div className="meta-item">
              <MapPin size={15} />
              <strong>Modalidad:</strong> {course.modalidad}
            </div>
            <div className="meta-item">
              <Users size={15} />
              <strong>Docente:</strong> {course.docente}
            </div>
            <div className="meta-item">
              <Award size={15} />
              <strong>Certificación:</strong> {course.certificacion} • Matrícula: {course.costoMatricula}
            </div>
            <div className="meta-item">
              <Calendar size={15} />
              <strong>Vacantes disponibles:</strong> {metrics.disponibles} de {metrics.totales} cupos
            </div>
          </div>

          <div>
            <h3 style={{ margin: '0 0 0.65rem', fontSize: '1rem', color: 'var(--navy)' }}>
              Plan de estudios / Contenidos del módulo
            </h3>
            <ul style={{ margin: 0, paddingLeft: '0', listStyle: 'none', display: 'grid', gap: '0.5rem' }}>
              {(course.temario || []).map((topic, idx) => (
                <li
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.5rem',
                    fontSize: '0.9rem',
                  }}
                >
                  <CheckCircle2 size={16} color="var(--emerald)" style={{ marginTop: '0.2rem', flexShrink: 0 }} />
                  <span>{topic}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Cerrar
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!canEnroll}
            onClick={() => {
              onClose()
              onEnroll({ tipo: 'curso', cursoId: course.id })
            }}
          >
            {canEnroll ? 'Inscribirme en este curso' : 'Inscripciones cerradas / Sin cupos'}
          </button>
        </div>
      </div>
    </div>
  )
}

