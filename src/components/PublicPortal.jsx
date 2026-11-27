import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Clock,
  EyeOff,
  Mail,
  MapPin,
  Phone,
  Search,
  Sparkles,
  Star,
  UserCheck,
} from 'lucide-react'
import React, { useMemo, useState } from 'react'
import { CourseDetailModal } from './CourseDetailModal'

function formatActivityDate(dateStr) {
  if (!dateStr) return { day: '--', month: '---' }
  const parts = dateStr.split('-')
  if (parts.length !== 3) return { day: dateStr, month: '' }
  const months = [
    'Ene',
    'Feb',
    'Mar',
    'Abr',
    'May',
    'Jun',
    'Jul',
    'Ago',
    'Sep',
    'Oct',
    'Nov',
    'Dic',
  ]
  const monthIndex = Math.max(0, Math.min(11, Number(parts[1]) - 1))
  return {
    day: parts[2],
    month: months[monthIndex] || parts[1],
  }
}

export function PublicPortal({
  siteConfig,
  courses,
  activities,
  getCourseMetrics,
  onOpenEnrollment,
  onGoToCMS,
}) {
  const [courseCategory, setCourseCategory] = useState('Todas')
  const [courseQuery, setCourseQuery] = useState('')
  const [activityType, setActivityType] = useState('Todas')
  const [selectedCourse, setSelectedCourse] = useState(null)

  const publishedCourses = useMemo(
    () => courses.filter((c) => c.publicado),
    [courses]
  )

  const publishedActivities = useMemo(
    () => activities.filter((a) => a.publicado),
    [activities]
  )

  const categories = useMemo(() => {
    const unique = Array.from(new Set(publishedCourses.map((c) => c.categoria)))
    return ['Todas', ...unique]
  }, [publishedCourses])

  const activityTypes = useMemo(() => {
    const unique = Array.from(new Set(publishedActivities.map((a) => a.tipo)))
    return ['Todas', ...unique]
  }, [publishedActivities])

  const filteredCourses = useMemo(() => {
    const q = courseQuery.trim().toLowerCase()
    return publishedCourses.filter((c) => {
      const matchCat = courseCategory === 'Todas' || c.categoria === courseCategory
      const matchQuery =
        !q ||
        c.titulo.toLowerCase().includes(q) ||
        c.descripcion.toLowerCase().includes(q) ||
        c.docente.toLowerCase().includes(q)
      return matchCat && matchQuery
    })
  }, [publishedCourses, courseCategory, courseQuery])

  const filteredActivities = useMemo(() => {
    return publishedActivities.filter(
      (a) => activityType === 'Todas' || a.tipo === activityType
    )
  }, [publishedActivities, activityType])

  const totalOpenSeats = useMemo(() => {
    return publishedCourses.reduce(
      (acc, c) => acc + getCourseMetrics(c.id).disponibles,
      0
    )
  }, [publishedCourses, getCourseMetrics])

  return (
    <main>
      {/* Hero */}
      <section id="inicio" className="hero">
        <div className="container">
          <div className="hero-card">
            <div style={{ position: 'relative', zIndex: 1 }}>
              <div className="hero-badge">
                <Sparkles size={14} />
                <span>{siteConfig.heroBadge}</span>
              </div>
              <h1 className="hero-title">{siteConfig.heroTitle}</h1>
              <p className="hero-desc">{siteConfig.heroDescription}</p>
              <div className="hero-actions">
                {siteConfig.showCoursesSection && (
                  <a href="#cursos" className="btn btn-primary">
                    Explorar Cursos
                    <ArrowRight size={16} />
                  </a>
                )}
                {siteConfig.registrationOpen && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => onOpenEnrollment()}
                  >
                    Inscribirme en línea
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ color: '#fff', border: '1px solid rgba(255,255,255,0.25)' }}
                  onClick={onGoToCMS}
                >
                  Administrar CMS
                </button>
              </div>
            </div>

            <aside className="hero-panel" aria-label="Resumen académico en vivo">
              <div className="hero-stat-grid">
                <div className="hero-stat">
                  <div className="hero-stat-value">{publishedCourses.length}</div>
                  <div className="hero-stat-label">Cursos publicados</div>
                </div>
                <div className="hero-stat">
                  <div className="hero-stat-value">{publishedActivities.length}</div>
                  <div className="hero-stat-label">Actividades activas</div>
                </div>
                <div className="hero-stat">
                  <div className="hero-stat-value">{totalOpenSeats}</div>
                  <div className="hero-stat-label">Vacantes disponibles</div>
                </div>
                <div className="hero-stat">
                  <div className="hero-stat-value">
                    {siteConfig.registrationOpen ? 'Abierta' : 'Cerrada'}
                  </div>
                  <div className="hero-stat-label">Matrícula en línea</div>
                </div>
              </div>

              <div className="hero-schedule-box">
                <Clock size={18} color="#fde68a" style={{ flexShrink: 0 }} />
                <div>
                  <strong>Horario Turno Tarde:</strong> {siteConfig.scheduleSummary}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Courses Section */}
      {siteConfig.showCoursesSection ? (
        <section id="cursos" className="section">
          <div className="container">
            <div className="section-header">
              <div>
                <div className="section-kicker">Oferta Formativa Publicada</div>
                <h2 className="section-title">Cursos Modulares de CETPRO</h2>
                <p className="section-subtitle">
                  Programas prácticos del turno tarde con certificación modular oficial. Solo se
                  muestran los cursos habilitados desde el panel CMS.
                </p>
              </div>
            </div>

            <div className="toolbar">
              <div className="filter-pills" role="group" aria-label="Filtrar por especialidad">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`filter-pill ${courseCategory === cat ? 'active' : ''}`}
                    onClick={() => setCourseCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="search-box">
                <Search size={16} />
                <input
                  type="search"
                  className="search-input"
                  placeholder="Buscar curso o docente..."
                  value={courseQuery}
                  onChange={(e) => setCourseQuery(e.target.value)}
                />
              </div>
            </div>

            {filteredCourses.length === 0 ? (
              <div className="empty-state">
                <BookOpen size={32} style={{ marginBottom: '0.5rem' }} />
                <h3 style={{ margin: '0 0 0.35rem', color: 'var(--navy)' }}>
                  No hay cursos publicados para este filtro
                </h3>
                <p style={{ margin: 0 }}>
                  Prueba otra categoría o publica más cursos desde la pestaña Control CMS.
                </p>
              </div>
            ) : (
              <div className="cards-grid">
                {filteredCourses.map((course) => {
                  const metrics = getCourseMetrics(course.id)
                  const occupiedRatio =
                    metrics.totales > 0
                      ? Math.min(100, Math.round((metrics.aprobadas / metrics.totales) * 100))
                      : 0
                  const canEnroll =
                    siteConfig.registrationOpen &&
                    course.inscripcionesAbiertas &&
                    metrics.disponibles > 0

                  return (
                    <article key={course.id} className="course-card">
                      <div
                        className="course-accent-bar"
                        style={{ backgroundColor: course.colorAcento || 'var(--accent)' }}
                      />
                      <div className="course-body">
                        <div className="card-badges">
                          <span className="badge badge-cat">{course.categoria}</span>
                          {course.destacado && (
                            <span className="badge badge-featured">
                              <Star size={12} fill="currentColor" />
                              Destacado
                            </span>
                          )}
                        </div>

                        <h3 className="course-title">{course.titulo}</h3>
                        <p className="course-desc">{course.descripcion}</p>

                        <div className="meta-list">
                          <div className="meta-item">
                            <Clock size={14} />
                            <span>{course.horario}</span>
                          </div>
                          <div className="meta-item">
                            <Award size={14} />
                            <span>
                              {course.duracion} • {course.costoMatricula}
                            </span>
                          </div>
                          <div className="meta-item">
                            <UserCheck size={14} />
                            <span>{course.docente}</span>
                          </div>
                        </div>

                        <div className="seats-bar-wrap">
                          <div className="seats-labels">
                            <span>
                              {metrics.disponibles > 0
                                ? `${metrics.disponibles} vacantes libres`
                                : 'Cupos agotados'}
                            </span>
                            <span>
                              {metrics.aprobadas}/{metrics.totales} inscritos
                            </span>
                          </div>
                          <div className="seats-track">
                            <div className="seats-fill" style={{ width: `${occupiedRatio}%` }} />
                          </div>
                        </div>

                        <div className="course-footer">
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => setSelectedCourse(course)}
                          >
                            Ver temario
                          </button>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            disabled={!canEnroll}
                            onClick={() =>
                              onOpenEnrollment({ tipo: 'curso', cursoId: course.id })
                            }
                          >
                            {canEnroll ? 'Inscribirme' : 'Cerrado'}
                          </button>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </div>
        </section>
      ) : (
        <section className="section">
          <div className="container">
            <div className="empty-state">
              <EyeOff size={28} style={{ marginBottom: '0.4rem' }} />
              <h3 style={{ margin: '0 0 0.25rem', color: 'var(--navy)' }}>
                Sección de Cursos oculta temporalmente desde el CMS
              </h3>
              <p style={{ margin: 0 }}>
                Puedes reactivar su visibilidad en cualquier momento desde Control CMS → Publicación
                y Ajustes.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Activities Section */}
      {siteConfig.showActivitiesSection && (
        <section id="actividades" className="section">
          <div className="container">
            <div className="section-header">
              <div>
                <div className="section-kicker">Agenda Institucional</div>
                <h2 className="section-title">Actividades de CETPRO</h2>
                <p className="section-subtitle">
                  Ferias productivas, talleres abiertos, campañas técnicas y ceremonias del turno
                  tarde.
                </p>
              </div>
            </div>

            <div className="toolbar">
              <div className="filter-pills" role="group" aria-label="Filtrar actividades">
                {activityTypes.map((type) => (
                  <button
                    key={type}
                    type="button"
                    className={`filter-pill ${activityType === type ? 'active' : ''}`}
                    onClick={() => setActivityType(type)}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {filteredActivities.length === 0 ? (
              <div className="empty-state">
                <Calendar size={32} style={{ marginBottom: '0.5rem' }} />
                <h3 style={{ margin: '0 0 0.35rem', color: 'var(--navy)' }}>
                  No hay actividades publicadas en esta categoría
                </h3>
                <p style={{ margin: 0 }}>
                  Activa o crea nuevas actividades desde el Panel CMS.
                </p>
              </div>
            ) : (
              <div className="activities-grid">
                {filteredActivities.map((act) => {
                  const { day, month } = formatActivityDate(act.fecha)
                  return (
                    <article key={act.id} className="activity-card">
                      <div className="date-tile">
                        <span className="date-day">{day}</span>
                        <span className="date-month">{month}</span>
                      </div>

                      <div className="activity-content">
                        <div className="card-badges">
                          <span className="badge badge-info">{act.tipo}</span>
                          {act.destacado && (
                            <span className="badge badge-featured">
                              <Star size={11} fill="currentColor" />
                              Destacada
                            </span>
                          )}
                        </div>

                        <h3 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--navy)' }}>
                          {act.titulo}
                        </h3>
                        <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                          {act.descripcion}
                        </p>

                        <div
                          style={{
                            display: 'grid',
                            gap: '0.28rem',
                            fontSize: '0.82rem',
                            color: 'var(--text)',
                            marginTop: '0.2rem',
                          }}
                        >
                          <div className="meta-item">
                            <Clock size={13} />
                            <span>{act.hora}</span>
                          </div>
                          <div className="meta-item">
                            <MapPin size={13} />
                            <span>{act.lugar}</span>
                          </div>
                        </div>

                        <div
                          style={{
                            marginTop: 'auto',
                            paddingTop: '0.5rem',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '0.5rem',
                          }}
                        >
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {act.responsable}
                          </span>
                          {act.requiereRegistro && siteConfig.registrationOpen && (
                            <button
                              type="button"
                              className="btn btn-navy btn-sm"
                              onClick={() =>
                                onOpenEnrollment({ tipo: 'actividad', actividadId: act.id })
                              }
                            >
                              Registrarme
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* CTA Strip */}
      <section className="section">
        <div className="container">
          <div className="cta-strip">
            <div>
              <h2 style={{ margin: '0 0 0.35rem', color: 'var(--navy)', fontFamily: 'var(--font-display)' }}>
                ¿Listo para asegurar tu vacante en el Turno Tarde?
              </h2>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                Completa tu preinscripción en línea en menos de 2 minutos. Nuestro equipo validará
                tu solicitud desde el sistema CMS.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-primary"
                disabled={!siteConfig.registrationOpen}
                onClick={() => onOpenEnrollment()}
              >
                {siteConfig.registrationOpen
                  ? 'Abrir ficha de inscripción'
                  : 'Inscripciones pausadas'}
              </button>
              <button type="button" className="btn btn-outline" onClick={onGoToCMS}>
                Gestionar en CMS
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contacto" className="footer">
        <div className="container footer-grid">
          <div>
            <h4>{siteConfig.institutionName}</h4>
            <p>{siteConfig.tagline}</p>
            <p>{siteConfig.scheduleSummary}</p>
          </div>
          <div>
            <h4>Atención al Estudiante</h4>
            <p className="meta-item">
              <MapPin size={14} /> {siteConfig.address}
            </p>
            <p className="meta-item">
              <Phone size={14} /> {siteConfig.phone}
            </p>
            <p className="meta-item">
              <Mail size={14} /> {siteConfig.email}
            </p>
          </div>
          <div>
            <h4>Administración Web</h4>
            <p>
              Controla qué cursos y actividades se publican en el portal y aprueba inscripciones en
              tiempo real.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ marginTop: '0.4rem' }}
              onClick={onGoToCMS}
            >
              Ir al Panel CMS
            </button>
          </div>
        </div>
      </footer>

      <CourseDetailModal
        course={selectedCourse}
        metrics={
          selectedCourse
            ? getCourseMetrics(selectedCourse.id)
            : { totales: 0, aprobadas: 0, pendientes: 0, disponibles: 0 }
        }
        registrationOpen={siteConfig.registrationOpen}
        onClose={() => setSelectedCourse(null)}
        onEnroll={onOpenEnrollment}
      />
    </main>
  )
}

