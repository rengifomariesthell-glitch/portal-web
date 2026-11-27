import { CheckCircle2 } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import { CMSPanel } from './components/cms/CMSPanel'
import { EnrollmentModal } from './components/EnrollmentModal'
import { Navbar } from './components/Navbar'
import { PublicPortal } from './components/PublicPortal'
import { usePortalCMS } from './hooks/usePortalCMS'

export function App() {
  const cms = usePortalCMS()
  const [viewMode, setViewMode] = useState('public')
  const [enrollModal, setEnrollModal] = useState({ open: false, target: null })
  const [toast, setToast] = useState('')

  useEffect(() => {
    if (!toast) return undefined
    const id = window.setTimeout(() => setToast(''), 3200)
    return () => window.clearTimeout(id)
  }, [toast])

  const pendingCount = cms.enrollments.filter((e) => e.estado === 'Pendiente').length

  const openEnrollment = (target = null) => {
    setEnrollModal({ open: true, target })
  }

  return (
    <div>
      <Navbar
        siteConfig={cms.siteConfig}
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        pendingCount={pendingCount}
        onOpenEnrollment={openEnrollment}
      />

      {viewMode === 'public' ? (
        <PublicPortal
          siteConfig={cms.siteConfig}
          courses={cms.courses}
          activities={cms.activities}
          getCourseMetrics={cms.getCourseMetrics}
          onOpenEnrollment={openEnrollment}
          onGoToCMS={() => setViewMode('cms')}
        />
      ) : (
        <CMSPanel
          siteConfig={cms.siteConfig}
          courses={cms.courses}
          activities={cms.activities}
          enrollments={cms.enrollments}
          getCourseMetrics={cms.getCourseMetrics}
          updateSiteConfig={cms.updateSiteConfig}
          saveCourse={cms.saveCourse}
          toggleCourseField={cms.toggleCourseField}
          deleteCourse={cms.deleteCourse}
          saveActivity={cms.saveActivity}
          toggleActivityField={cms.toggleActivityField}
          deleteActivity={cms.deleteActivity}
          updateEnrollment={cms.updateEnrollment}
          deleteEnrollment={cms.deleteEnrollment}
          onOpenManualEnrollment={openEnrollment}
          onGoToPortal={() => setViewMode('public')}
          resetDemoData={cms.resetDemoData}
          importPortalData={cms.importPortalData}
          notify={setToast}
        />
      )}

      {enrollModal.open && (
        <EnrollmentModal
          isOpen={enrollModal.open}
          initialTarget={enrollModal.target}
          courses={cms.courses}
          activities={cms.activities}
          onClose={() => setEnrollModal({ open: false, target: null })}
          onSubmitEnrollment={(payload) => {
            const created = cms.addEnrollment(payload)
            setToast(`Inscripción ${created.codigo} registrada.`)
            return created
          }}
        />
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <CheckCircle2 size={18} color="#4ade80" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  )
}

export default App

