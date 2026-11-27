import { GraduationCap, Globe, SlidersHorizontal, Sparkles } from 'lucide-react'
import React from 'react'

export function Navbar({
  siteConfig,
  viewMode,
  onChangeViewMode,
  pendingCount,
  onOpenEnrollment,
}) {
  return (
    <>
      {siteConfig.showBanner && siteConfig.bannerText && (
        <div className="announcement-bar">
          <Sparkles size={15} />
          <span>{siteConfig.bannerText}</span>
        </div>
      )}

      <header className="navbar">
        <div className="container navbar-inner">
          <div
            className="brand"
            role="button"
            tabIndex={0}
            onClick={() => onChangeViewMode('public')}
            onKeyDown={(e) => e.key === 'Enter' && onChangeViewMode('public')}
          >
            <div className="brand-mark">
              <GraduationCap size={22} />
            </div>
            <div>
              <div className="brand-title">{siteConfig.institutionName}</div>
              <div className="brand-sub">{siteConfig.tagline}</div>
            </div>
          </div>

          {viewMode === 'public' && (
            <nav className="nav-links" aria-label="Navegación principal">
              <a className="nav-link" href="#inicio">
                Inicio
              </a>
              {siteConfig.showCoursesSection && (
                <a className="nav-link" href="#cursos">
                  Cursos CETPRO
                </a>
              )}
              {siteConfig.showActivitiesSection && (
                <a className="nav-link" href="#actividades">
                  Actividades
                </a>
              )}
              <a className="nav-link" href="#contacto">
                Contacto
              </a>
            </nav>
          )}

          <div className="nav-actions">
            {viewMode === 'public' && siteConfig.registrationOpen && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onOpenEnrollment()}
              >
                Inscribirme
              </button>
            )}

            <div className="mode-switch" role="group" aria-label="Selector de vista">
              <button
                type="button"
                className={`mode-btn ${viewMode === 'public' ? 'active' : ''}`}
                onClick={() => onChangeViewMode('public')}
              >
                <Globe size={14} />
                Portal Público
              </button>
              <button
                type="button"
                className={`mode-btn ${viewMode === 'cms' ? 'active' : ''}`}
                onClick={() => onChangeViewMode('cms')}
              >
                <SlidersHorizontal size={14} />
                Control CMS
                {pendingCount > 0 && <span className="pill-count">{pendingCount}</span>}
              </button>
            </div>
          </div>
        </div>
      </header>
    </>
  )
}

