import { useEffect, useState } from 'react'
import {
  INITIAL_ACTIVITIES,
  INITIAL_COURSES,
  INITIAL_ENROLLMENTS,
  INITIAL_SITE_CONFIG,
  STORAGE_KEY,
} from '../data/initialData'

function createDefaultState() {
  return {
    siteConfig: INITIAL_SITE_CONFIG,
    courses: INITIAL_COURSES,
    activities: INITIAL_ACTIVITIES,
    enrollments: INITIAL_ENROLLMENTS,
  }
}

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return createDefaultState()
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return createDefaultState()
    return {
      siteConfig: { ...INITIAL_SITE_CONFIG, ...(parsed.siteConfig || {}) },
      courses: Array.isArray(parsed.courses) ? parsed.courses : INITIAL_COURSES,
      activities: Array.isArray(parsed.activities) ? parsed.activities : INITIAL_ACTIVITIES,
      enrollments: Array.isArray(parsed.enrollments) ? parsed.enrollments : INITIAL_ENROLLMENTS,
    }
  } catch {
    return createDefaultState()
  }
}

function makeId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

function makeEnrollmentCode() {
  const num = Math.floor(1000 + Math.random() * 9000)
  return `CET-2026-${num}`
}

export function usePortalCMS() {
  const [state, setState] = useState(loadState)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state])

  // --- Site config ---
  const updateSiteConfig = (partial) => {
    setState((prev) => ({
      ...prev,
      siteConfig: { ...prev.siteConfig, ...partial },
    }))
  }

  // --- Courses ---
  const saveCourse = (courseData) => {
    setState((prev) => {
      if (courseData.id) {
        return {
          ...prev,
          courses: prev.courses.map((c) => (c.id === courseData.id ? { ...c, ...courseData } : c)),
        }
      }
      const newCourse = {
        ...courseData,
        id: makeId('cur'),
      }
      return {
        ...prev,
        courses: [newCourse, ...prev.courses],
      }
    })
  }

  const toggleCourseField = (id, field) => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => (c.id === id ? { ...c, [field]: !c[field] } : c)),
    }))
  }

  const deleteCourse = (id) => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== id),
    }))
  }

  // --- Activities ---
  const saveActivity = (activityData) => {
    setState((prev) => {
      if (activityData.id) {
        return {
          ...prev,
          activities: prev.activities.map((a) =>
            a.id === activityData.id ? { ...a, ...activityData } : a
          ),
        }
      }
      const newActivity = {
        ...activityData,
        id: makeId('act'),
      }
      return {
        ...prev,
        activities: [newActivity, ...prev.activities],
      }
    })
  }

  const toggleActivityField = (id, field) => {
    setState((prev) => ({
      ...prev,
      activities: prev.activities.map((a) => (a.id === id ? { ...a, [field]: !a[field] } : a)),
    }))
  }

  const deleteActivity = (id) => {
    setState((prev) => ({
      ...prev,
      activities: prev.activities.filter((a) => a.id !== id),
    }))
  }

  // --- Enrollments ---
  const addEnrollment = (payload) => {
    const newEnrollment = {
      id: makeId('ins'),
      codigo: makeEnrollmentCode(),
      estado: payload.estado || 'Pendiente',
      notasAdmin: payload.notasAdmin || '',
      fechaRegistro: new Date().toISOString(),
      ...payload,
    }
    setState((prev) => ({
      ...prev,
      enrollments: [newEnrollment, ...prev.enrollments],
    }))
    return newEnrollment
  }

  const updateEnrollment = (id, partial) => {
    setState((prev) => ({
      ...prev,
      enrollments: prev.enrollments.map((e) => (e.id === id ? { ...e, ...partial } : e)),
    }))
  }

  const deleteEnrollment = (id) => {
    setState((prev) => ({
      ...prev,
      enrollments: prev.enrollments.filter((e) => e.id !== id),
    }))
  }

  // --- Helpers ---
  const getCourseMetrics = (courseId) => {
    const course = state.courses.find((c) => c.id === courseId)
    const totales = Number(course?.cuposTotales || 0)
    const related = state.enrollments.filter((e) => e.tipo !== 'actividad' && e.cursoId === courseId)
    const aprobadas = related.filter((e) => e.estado === 'Aprobada').length
    const pendientes = related.filter((e) => e.estado === 'Pendiente').length
    const disponibles = Math.max(0, totales - aprobadas)
    return { totales, aprobadas, pendientes, disponibles }
  }

  const resetDemoData = () => {
    const fresh = createDefaultState()
    setState(fresh)
  }

  const importPortalData = (parsed) => {
    if (!parsed || typeof parsed !== 'object') return false
    setState({
      siteConfig: { ...INITIAL_SITE_CONFIG, ...(parsed.siteConfig || {}) },
      courses: Array.isArray(parsed.courses) ? parsed.courses : INITIAL_COURSES,
      activities: Array.isArray(parsed.activities) ? parsed.activities : INITIAL_ACTIVITIES,
      enrollments: Array.isArray(parsed.enrollments) ? parsed.enrollments : INITIAL_ENROLLMENTS,
    })
    return true
  }

  return {
    siteConfig: state.siteConfig,
    courses: state.courses,
    activities: state.activities,
    enrollments: state.enrollments,
    updateSiteConfig,
    saveCourse,
    toggleCourseField,
    deleteCourse,
    saveActivity,
    toggleActivityField,
    deleteActivity,
    addEnrollment,
    updateEnrollment,
    deleteEnrollment,
    getCourseMetrics,
    resetDemoData,
    importPortalData,
  }
}

