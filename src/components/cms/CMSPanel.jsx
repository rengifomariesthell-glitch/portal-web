import {
  BookOpen,
  Calendar,
  Check,
  ClipboardList,
  Clock,
  Download,
  Edit3,
  Globe,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Star,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import React, { useCallback, useMemo, useRef, useState } from 'react'
import { ENROLLMENT_STATUSES } from '../../data/initialData'
import { SwitchToggle } from '../SwitchToggle'
import { ActivityEditorModal } from './ActivityEditorModal'
import { CourseEditorModal } from './CourseEditorModal'

function statusBadgeClass(status) {
  switch (status) {
    case 'Aprobada':
      return 'badge-success'
    case 'Pendiente':
      return 'badge-warn'
    case 'En espera':
      return 'badge-info'
    case 'Rechazada':
      return 'badge-danger'
    default:
      return 'badge-muted'
  }
}

export function CMSPanel({
  siteConfig,
  courses,
  activities,
  enrollments,
  getCourseMetrics,
  updateSiteConfig,
  saveCourse,
  toggleCourseField,
  deleteCourse,
  saveActivity,
  toggleActivityField,
  deleteActivity,
  updateEnrollment,
  deleteEnrollment,
  onOpenManualEnrollment,
  onGoToPortal,
  resetDemoData,
  importPortalData,
  notify,
}) {
  const [activeTab, setActiveTab] = useState('inscripciones')
  const [statusFilter, setStatusFilter] = useState('Todas')
  const [enrollSearch, setEnrollSearch] = useState('')
  const [editingCourse, setEditingCourse] = useState(null)
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false)
  const [editingActivity, setEditingActivity] = useState(null)
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false)
  const [noteModalItem, setNoteModalItem] = useState(null)
  const [noteText, setNoteText] = useState('')
  const fileInputRef = useRef(null)

  const stats = useMemo(() => {
    const pubCourses = courses.filter((c) => c.publicado).length
    const pubActivities = activities.filter((a) => a.publicado).length
    const pending = enrollments.filter((e) => e.estado === 'Pendiente').length
    const approved = enrollments.filter((e) => e.estado === 'Aprobada').length
    return { pubCourses, pubActivities, pending, approved }
  }, [courses, activities, enrollments])

  const getTargetLabel = useCallback(
    (enrollment) => {
      if (enrollment.tipo === 'actividad') {
        return (
          activities.find((a) => a.id === enrollment.actividadId)?.titulo ||
          'Actividad eliminada'
        )
      }
      return courses.find((c) => c.id === enrollment.cursoId)?.titulo || 'Curso eliminado'
    },
    [activities, courses]
  )

  const filteredEnrollments = useMemo(() => {
    const q = enrollSearch.trim().toLowerCase()
    return enrollments.filter((e) => {
      const matchStatus = statusFilter === 'Todas' || e.estado === statusFilter
      const targetName = getTargetLabel(e).toLowerCase()
      const fullName = `${e.nombres} ${e.apellidos}`.toLowerCase()
      const matchQ =
        !q ||
        fullName.includes(q) ||
        e.dni.includes(q) ||
        e.codigo.toLowerCase().includes(q) ||
        targetName.includes(q)
      return matchStatus && matchQ
    })
  }, [enrollments, statusFilter, enrollSearch, getTargetLabel])

  const handleExportCSV = () => {
    const headers = [
      'Codigo',
      'Tipo',
      'Programa/Actividad',
      'Nombres',
      'Apellidos',
      'DNI',
      'Telefono',
      'Correo',
      'Distrito',
      'Estado',
      'Notas',
      'Fecha',
    ]
    const rows = filteredEnrollments.map((e) => [
      e.codigo,
      e.tipo === 'actividad' ? 'Actividad' : 'Curso',
      getTargetLabel(e),
      e.nombres,
      e.apellidos,
      e.dni,
      e.telefono,
      e.correo || '',
      e.distrito || '',
      e.estado,
      (e.notasAdmin || '').replace(/\n/g, ' '),
      e.fechaRegistro,
    ])
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n')

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `inscripciones_cetpro_tarde_${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
    notify('Reporte CSV de inscripciones descargado.')
  }

  const handleExportJSON = () => {
    const payload = JSON.stringify({ siteConfig, courses, activities, enrollments }, null, 2)
    const blob = new Blob([payload], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `respaldo_cms_cetpro_${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
    notify('Respaldo JSON del CMS exportado.')
  }

  const handleImportJSON = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''))
        if (importPortalData(parsed)) {
          notify('Datos del CMS restaurados correctamente.')
        } else {
          notify('Archivo JSON inválido.')
        }
      } catch {
        notify('No se pudo leer el archivo JSON.')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <main className="cms-shell">
      <div className="container">
        <div className="cms-header">
          <div>
            <div className="section-kicker">Panel Administrativo CMS</div>
            <h1 className="section-title">Control de Publicaciones e Inscripciones</h1>
            <p className="section-subtitle">
              Administra qué cursos y actividades ve el público y aprueba o gestiona cada ficha de
              inscripción en tiempo real.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-outline" onClick={onGoToPortal}>
              <Globe size={16} />
              Ver Portal Público
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onOpenManualEnrollment()}
            >
              <UserPlus size={16} />
              Registrar inscripción
            </button>
          </div>
        </div>

        {/* KPIs */}
        <div className="kpi-grid">
          <div className="kpi-card">
            <div>
              <div className="kpi-label">Cursos Publicados</div>
              <div className="kpi-value">
                {stats.pubCourses} <span style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>/ {courses.length}</span>
              </div>
              <div className="kpi-sub">Visibles en el portal</div>
            </div>
            <div className="kpi-icon" style={{ background: '#ede9fe', color: '#5b21b6' }}>
              <BookOpen size={22} />
            </div>
          </div>

          <div className="kpi-card">
            <div>
              <div className="kpi-label">Actividades Publicadas</div>
              <div className="kpi-value">
                {stats.pubActivities} <span style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>/ {activities.length}</span>
              </div>
              <div className="kpi-sub">Agenda CETPRO activa</div>
            </div>
            <div className="kpi-icon" style={{ background: 'var(--info-bg)', color: 'var(--info)' }}>
              <Calendar size={22} />
            </div>
          </div>

          <div className="kpi-card">
            <div>
              <div className="kpi-label">Solicitudes Pendientes</div>
              <div className="kpi-value">{stats.pending}</div>
              <div className="kpi-sub">Requieren revisión CMS</div>
            </div>
            <div className="kpi-icon" style={{ background: 'var(--warn-bg)', color: 'var(--warn)' }}>
              <Clock size={22} />
            </div>
          </div>

          <div className="kpi-card">
            <div>
              <div className="kpi-label">Inscripciones Aprobadas</div>
              <div className="kpi-value">{stats.approved}</div>
              <div className="kpi-sub">De {enrollments.length} registros totales</div>
            </div>
            <div className="kpi-icon" style={{ background: 'var(--emerald-bg)', color: 'var(--emerald)' }}>
              <Users size={22} />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="cms-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'inscripciones'}
            className={`cms-tab ${activeTab === 'inscripciones' ? 'active' : ''}`}
            onClick={() => setActiveTab('inscripciones')}
          >
            <ClipboardList size={16} />
            Inscripciones ({enrollments.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'cursos'}
            className={`cms-tab ${activeTab === 'cursos' ? 'active' : ''}`}
            onClick={() => setActiveTab('cursos')}
          >
            <BookOpen size={16} />
            Cursos ({courses.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'actividades'}
            className={`cms-tab ${activeTab === 'actividades' ? 'active' : ''}`}
            onClick={() => setActiveTab('actividades')}
          >
            <Calendar size={16} />
            Actividades ({activities.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'publicacion'}
            className={`cms-tab ${activeTab === 'publicacion' ? 'active' : ''}`}
            onClick={() => setActiveTab('publicacion')}
          >
            <Settings size={16} />
            Control de Publicación y Portal
          </button>
        </div>

        {/* TAB 1: INSCRIPCIONES */}
        {activeTab === 'inscripciones' && (
          <div className="panel-card">
            <div className="panel-card-header">
              <div className="filter-pills">
                {['Todas', ...ENROLLMENT_STATUSES].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`filter-pill ${statusFilter === st ? 'active' : ''}`}
                    onClick={() => setStatusFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <div className="search-box">
                  <Search size={16} />
                  <input
                    type="search"
                    className="search-input"
                    placeholder="Buscar postulante, DNI o código..."
                    value={enrollSearch}
                    onChange={(e) => setEnrollSearch(e.target.value)}
                  />
                </div>
                <button type="button" className="btn btn-outline btn-sm" onClick={handleExportCSV}>
                  <Download size={15} />
                  Exportar CSV
                </button>
              </div>
            </div>

            <div className="table-wrap">
              <table className="cms-table">
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Postulante</th>
                    <th>Contacto</th>
                    <th>Curso / Actividad</th>
                    <th>Estado</th>
                    <th>Notas CMS</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEnrollments.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                        No se encontraron inscripciones con ese filtro.
                      </td>
                    </tr>
                  ) : (
                    filteredEnrollments.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <strong>{item.codigo}</strong>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {new Date(item.fechaRegistro).toLocaleDateString('es-PE')}
                          </div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 700, color: 'var(--navy)' }}>
                            {item.nombres} {item.apellidos}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            DNI: {item.dni} {item.distrito ? `• ${item.distrito}` : ''}
                          </div>
                        </td>
                        <td>
                          <div>{item.telefono}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {item.correo || 'Sin correo'}
                          </div>
                        </td>
                        <td>
                          <span className="badge badge-muted" style={{ marginBottom: '0.25rem' }}>
                            {item.tipo === 'actividad' ? 'Actividad' : 'Curso'}
                          </span>
                          <div style={{ fontWeight: 600, maxWidth: '230px' }}>
                            {getTargetLabel(item)}
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${statusBadgeClass(item.estado)}`}>
                            {item.estado}
                          </span>
                        </td>
                        <td style={{ maxWidth: '200px' }}>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            {item.notasAdmin || '—'}
                          </div>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{ padding: '0.2rem 0.45rem', marginTop: '0.2rem' }}
                            onClick={() => {
                              setNoteModalItem(item)
                              setNoteText(item.notasAdmin || '')
                            }}
                          >
                            <Edit3 size={12} /> Nota
                          </button>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                            {item.estado !== 'Aprobada' && (
                              <button
                                type="button"
                                className="btn btn-success-soft btn-sm"
                                title="Aprobar inscripción"
                                onClick={() => {
                                  updateEnrollment(item.id, { estado: 'Aprobada' })
                                  notify(`Inscripción ${item.codigo} aprobada.`)
                                }}
                              >
                                <Check size={14} /> Aprobar
                              </button>
                            )}
                            {item.estado !== 'En espera' && (
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                title="Pasar a lista de espera"
                                onClick={() => {
                                  updateEnrollment(item.id, { estado: 'En espera' })
                                  notify(`Inscripción ${item.codigo} en espera.`)
                                }}
                              >
                                Espera
                              </button>
                            )}
                            {item.estado !== 'Rechazada' && (
                              <button
                                type="button"
                                className="btn btn-danger-soft btn-sm"
                                title="Rechazar inscripción"
                                onClick={() => {
                                  updateEnrollment(item.id, { estado: 'Rechazada' })
                                  notify(`Inscripción ${item.codigo} rechazada.`)
                                }}
                              >
                                <X size={14} />
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              title="Eliminar registro"
                              onClick={() => {
                                deleteEnrollment(item.id)
                                notify('Registro eliminado.')
                              }}
                            >
                              <Trash2 size={14} color="var(--danger)" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: CURSOS */}
        {activeTab === 'cursos' && (
          <div className="panel-card">
            <div className="panel-card-header">
              <div>
                <h2 style={{ margin: 0, fontSize: '1.08rem', color: 'var(--navy)' }}>
                  Catálogo de Cursos CETPRO
                </h2>
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  Activa o desactiva la publicación de cada curso en tiempo real.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setEditingCourse(null)
                  setIsCourseModalOpen(true)
                }}
              >
                <Plus size={16} />
                Nuevo Curso
              </button>
            </div>

            <div className="table-wrap">
              <table className="cms-table">
                <thead>
                  <tr>
                    <th>Curso / Especialidad</th>
                    <th>Docente y Horario</th>
                    <th>Cupos</th>
                    <th>Publicado en Web</th>
                    <th>Matrícula Abierta</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map((course) => {
                    const m = getCourseMetrics(course.id)
                    return (
                      <tr key={course.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span
                              style={{
                                width: '10px',
                                height: '10px',
                                borderRadius: '50%',
                                background: course.colorAcento,
                                flexShrink: 0,
                              }}
                            />
                            <strong style={{ color: 'var(--navy)' }}>{course.titulo}</strong>
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                            {course.categoria} • {course.modulo}
                          </div>
                        </td>
                        <td>
                          <div>{course.docente}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {course.horario}
                          </div>
                        </td>
                        <td>
                          <strong>
                            {m.aprobadas}/{m.totales}
                          </strong>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                            {m.pendientes} pendiente(s)
                          </div>
                        </td>
                        <td>
                          <SwitchToggle
                            checked={course.publicado}
                            onChange={() => {
                              toggleCourseField(course.id, 'publicado')
                              notify(
                                course.publicado
                                  ? 'Curso ocultado del portal.'
                                  : 'Curso publicado en el portal.'
                              )
                            }}
                          />
                        </td>
                        <td>
                          <SwitchToggle
                            checked={course.inscripcionesAbiertas}
                            labelOn="Abierta"
                            labelOff="Cerrada"
                            onChange={() => toggleCourseField(course.id, 'inscripcionesAbiertas')}
                          />
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.35rem' }}>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              title={course.destacado ? 'Quitar destacado' : 'Destacar curso'}
                              onClick={() => toggleCourseField(course.id, 'destacado')}
                            >
                              <Star
                                size={15}
                                color={course.destacado ? '#d97706' : 'var(--text-muted)'}
                                fill={course.destacado ? '#fbbf24' : 'none'}
                              />
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => {
                                setEditingCourse(course)
                                setIsCourseModalOpen(true)
                              }}
                            >
                              <Edit3 size={14} /> Editar
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              title="Eliminar curso"
                              onClick={() => {
                                deleteCourse(course.id)
                                notify('Curso eliminado del CMS.')
                              }}
                            >
                              <Trash2 size={15} color="var(--danger)" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: ACTIVIDADES */}
        {activeTab === 'actividades' && (
          <div className="panel-card">
            <div className="panel-card-header">
              <div>
                <h2 style={{ margin: 0, fontSize: '1.08rem', color: 'var(--navy)' }}>
                  Agenda de Actividades CETPRO
                </h2>
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  Publica ferias, talleres abiertos, campañas y ceremonias institucionales.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setEditingActivity(null)
                  setIsActivityModalOpen(true)
                }}
              >
                <Plus size={16} />
                Nueva Actividad
              </button>
            </div>

            <div className="table-wrap">
              <table className="cms-table">
                <thead>
                  <tr>
                    <th>Actividad</th>
                    <th>Fecha y Lugar</th>
                    <th>Registro en línea</th>
                    <th>Publicado en Web</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {activities.map((act) => (
                    <tr key={act.id}>
                      <td>
                        <span className="badge badge-info" style={{ marginBottom: '0.25rem' }}>
                          {act.tipo}
                        </span>
                        <div style={{ fontWeight: 700, color: 'var(--navy)' }}>{act.titulo}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {act.responsable}
                        </div>
                      </td>
                      <td>
                        <div>
                          <strong>{act.fecha}</strong> • {act.hora}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {act.lugar}
                        </div>
                      </td>
                      <td>
                        <SwitchToggle
                          checked={act.requiereRegistro}
                          labelOn="Con ficha"
                          labelOff="Solo info"
                          onChange={() => toggleActivityField(act.id, 'requiereRegistro')}
                        />
                      </td>
                      <td>
                        <SwitchToggle
                          checked={act.publicado}
                          onChange={() => {
                            toggleActivityField(act.id, 'publicado')
                            notify(
                              act.publicado
                                ? 'Actividad ocultada del portal.'
                                : 'Actividad publicada en el portal.'
                            )
                          }}
                        />
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.35rem' }}>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            title="Destacar actividad"
                            onClick={() => toggleActivityField(act.id, 'destacado')}
                          >
                            <Star
                              size={15}
                              color={act.destacado ? '#d97706' : 'var(--text-muted)'}
                              fill={act.destacado ? '#fbbf24' : 'none'}
                            />
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => {
                              setEditingActivity(act)
                              setIsActivityModalOpen(true)
                            }}
                          >
                            <Edit3 size={14} /> Editar
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            title="Eliminar actividad"
                            onClick={() => {
                              deleteActivity(act.id)
                              notify('Actividad eliminada.')
                            }}
                          >
                            <Trash2 size={15} color="var(--danger)" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: CONTROL DE PUBLICACIÓN Y AJUSTES */}
        {activeTab === 'publicacion' && (
          <div className="settings-grid">
            <div className="panel-card" style={{ padding: '1.35rem' }}>
              <h2 style={{ margin: '0 0 0.25rem', fontSize: '1.1rem', color: 'var(--navy)' }}>
                Visibilidad de Secciones del Portal
              </h2>
              <p style={{ margin: '0 0 1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Decide qué bloques ve el público y si la matrícula en línea está habilitada.
              </p>

              <div className="setting-row">
                <div>
                  <strong style={{ color: 'var(--navy)' }}>Cinta de comunicado superior</strong>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Muestra un aviso destacado en la parte más alta de la web.
                  </div>
                </div>
                <SwitchToggle
                  checked={siteConfig.showBanner}
                  labelOn="Visible"
                  labelOff="Oculta"
                  onChange={() => updateSiteConfig({ showBanner: !siteConfig.showBanner })}
                />
              </div>

              <div className="setting-row">
                <div>
                  <strong style={{ color: 'var(--navy)' }}>Sección pública de Cursos</strong>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Muestra u oculta todo el catálogo de cursos en la portada.
                  </div>
                </div>
                <SwitchToggle
                  checked={siteConfig.showCoursesSection}
                  labelOn="Visible"
                  labelOff="Oculta"
                  onChange={() =>
                    updateSiteConfig({ showCoursesSection: !siteConfig.showCoursesSection })
                  }
                />
              </div>

              <div className="setting-row">
                <div>
                  <strong style={{ color: 'var(--navy)' }}>Sección pública de Actividades</strong>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Controla si la agenda de ferias y talleres aparece en la web.
                  </div>
                </div>
                <SwitchToggle
                  checked={siteConfig.showActivitiesSection}
                  labelOn="Visible"
                  labelOff="Oculta"
                  onChange={() =>
                    updateSiteConfig({ showActivitiesSection: !siteConfig.showActivitiesSection })
                  }
                />
              </div>

              <div className="setting-row">
                <div>
                  <strong style={{ color: 'var(--navy)' }}>Inscripciones en línea globales</strong>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Cierra o abre el formulario de postulación en todo el sitio.
                  </div>
                </div>
                <SwitchToggle
                  checked={siteConfig.registrationOpen}
                  labelOn="Abiertas"
                  labelOff="Pausadas"
                  onChange={() =>
                    updateSiteConfig({ registrationOpen: !siteConfig.registrationOpen })
                  }
                />
              </div>

              <div style={{ marginTop: '1.25rem', display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={handleExportJSON}>
                  <Download size={15} /> Respaldar CMS (JSON)
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={15} /> Importar respaldo
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  style={{ display: 'none' }}
                  onChange={handleImportJSON}
                />
                <button
                  type="button"
                  className="btn btn-danger-soft btn-sm"
                  onClick={() => {
                    resetDemoData()
                    notify('Datos iniciales restaurados.')
                  }}
                >
                  <RotateCcw size={15} /> Restablecer demo
                </button>
              </div>
            </div>

            <div className="panel-card" style={{ padding: '1.35rem' }}>
              <h2 style={{ margin: '0 0 0.25rem', fontSize: '1.1rem', color: 'var(--navy)' }}>
                Identidad y Textos Publicados
              </h2>
              <p style={{ margin: '0 0 1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Personaliza los textos institucionales que aparecen en la portada y pie de página.
              </p>

              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label" htmlFor="cfg-name">
                    Nombre del CETPRO
                  </label>
                  <input
                    id="cfg-name"
                    className="input"
                    value={siteConfig.institutionName}
                    onChange={(e) => updateSiteConfig({ institutionName: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="cfg-tagline">
                    Subtítulo
                  </label>
                  <input
                    id="cfg-tagline"
                    className="input"
                    value={siteConfig.tagline}
                    onChange={(e) => updateSiteConfig({ tagline: e.target.value })}
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label" htmlFor="cfg-banner">
                    Texto del comunicado superior
                  </label>
                  <input
                    id="cfg-banner"
                    className="input"
                    value={siteConfig.bannerText}
                    onChange={(e) => updateSiteConfig({ bannerText: e.target.value })}
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label" htmlFor="cfg-hero-title">
                    Titular principal (Hero)
                  </label>
                  <input
                    id="cfg-hero-title"
                    className="input"
                    value={siteConfig.heroTitle}
                    onChange={(e) => updateSiteConfig({ heroTitle: e.target.value })}
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label" htmlFor="cfg-hero-desc">
                    Descripción de portada
                  </label>
                  <textarea
                    id="cfg-hero-desc"
                    className="textarea"
                    value={siteConfig.heroDescription}
                    onChange={(e) => updateSiteConfig({ heroDescription: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="cfg-phone">
                    Teléfono / WhatsApp
                  </label>
                  <input
                    id="cfg-phone"
                    className="input"
                    value={siteConfig.phone}
                    onChange={(e) => updateSiteConfig({ phone: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="cfg-email">
                    Correo institucional
                  </label>
                  <input
                    id="cfg-email"
                    className="input"
                    value={siteConfig.email}
                    onChange={(e) => updateSiteConfig({ email: e.target.value })}
                  />
                </div>
                <div className="form-field full">
                  <label className="form-label" htmlFor="cfg-addr">
                    Dirección y pabellón
                  </label>
                  <input
                    id="cfg-addr"
                    className="input"
                    value={siteConfig.address}
                    onChange={(e) => updateSiteConfig({ address: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Course Editor Modal */}
      {isCourseModalOpen && (
        <CourseEditorModal
          course={editingCourse}
          onClose={() => setIsCourseModalOpen(false)}
          onSave={(data) => {
            saveCourse(data)
            notify(data.id ? 'Curso actualizado en el CMS.' : 'Nuevo curso creado.')
          }}
        />
      )}

      {/* Activity Editor Modal */}
      {isActivityModalOpen && (
        <ActivityEditorModal
          activity={editingActivity}
          onClose={() => setIsActivityModalOpen(false)}
          onSave={(data) => {
            saveActivity(data)
            notify(data.id ? 'Actividad actualizada en el CMS.' : 'Nueva actividad creada.')
          }}
        />
      )}

      {/* Admin Note Modal */}
      {noteModalItem && (
        <div className="modal-backdrop" onClick={() => setNoteModalItem(null)}>
          <div
            className="modal-dialog"
            style={{ width: 'min(480px, 100%)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2 className="modal-title">Nota administrativa — {noteModalItem.codigo}</h2>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setNoteModalItem(null)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-field">
                <label className="form-label" htmlFor="admin-note-input">
                  Observación interna de secretaría
                </label>
                <textarea
                  id="admin-note-input"
                  className="textarea"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Ej. Entregó copia de DNI y recibo de matrícula..."
                />
              </div>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setNoteModalItem(null)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  updateEnrollment(noteModalItem.id, { notasAdmin: noteText.trim() })
                  setNoteModalItem(null)
                  notify('Nota actualizada.')
                }}
              >
                Guardar nota
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

