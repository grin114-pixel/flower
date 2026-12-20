import { useEffect, useState } from 'react'
import { Plus, Search, Shuffle } from 'lucide-react'
import { useFlowers } from './hooks/useFlowers'
import FlowerCard from './components/FlowerCard'
import FlowerModal from './components/FlowerModal'
import ImageViewerModal from './components/ImageViewerModal'
import ConfirmModal from './components/ConfirmModal'
import SamplePage from './components/SamplePage'
import AdminPage from './components/AdminPage'
import headerFlowerIcon from './assets/flower-header-line.png'
import butterflyImg from './assets/flower-butterfly.png'
import './App.css'

function usePathname() {
  const [pathname, setPathname] = useState(() => window.location.pathname)
  useEffect(() => {
    const onPop = () => setPathname(window.location.pathname)
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  return pathname
}

function FlowerLogo() {
  return (
    <span className="app-logo-wrap">
      <img className="app-logo-img" src={headerFlowerIcon} alt="" width="21" height="21" />
    </span>
  )
}

export default function App() {
  const pathname = usePathname()
  if (pathname === '/sample' || pathname.startsWith('/sample/')) {
    return <SamplePage />
  }
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return (
      <AdminPage
        onBack={() => {
          window.history.pushState({}, '', '/')
          window.dispatchEvent(new PopStateEvent('popstate'))
        }}
      />
    )
  }
  return <MainApp session={null} />
}

function MainApp({ session }) {
  const { flowers, loading, addFlower, updateFlower, deleteFlower, shuffleFlowers, refetch } =
    useFlowers(session?.user?.id)
  const [showFlowerModal, setShowFlowerModal] = useState(false)
  const [editFlower, setEditFlower] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [viewer, setViewer] = useState(null)

  const q = searchQuery.trim().toLowerCase()
  const filtered =
    q.length > 0 ? flowers.filter((f) => (f.name || '').toLowerCase().includes(q)) : flowers

  const handleSave = async (data) => {
    if (editFlower) {
      await updateFlower(editFlower.id, data)
    } else {
      await addFlower(data)
    }
    setEditFlower(null)
  }

  const handleEdit = (flower) => {
    setEditFlower(flower)
    setShowFlowerModal(true)
  }

  const handleCloseModal = () => {
    setShowFlowerModal(false)
    setEditFlower(null)
  }

  const handleRequestDelete = (flower) => {
    setDeleteTarget(flower)
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    await deleteFlower(deleteTarget.id)
    await refetch()
    setDeleteTarget(null)
  }

  return (
    <>
      <div className="app">
        <header className="app-header">
          <div className="header-inner">
            <div className="header-left">
              <FlowerLogo />
              <h1
                className="app-title app-title-link"
                onClick={() => {
                  setSearchQuery('')
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setSearchQuery('')
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }
                }}
                title="메인으로"
                aria-label="메인으로 이동"
              >
                나의 꽃사전
              </h1>
            </div>

            <div className="header-center">
              <div className="header-search">
                <Search className="header-search-icon" size={12} aria-hidden />
                <input
                  type="search"
                  className="header-search-input"
                  placeholder="검색"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  enterKeyHint="search"
                  autoComplete="off"
                />
              </div>
            </div>

            <div className="header-right">
              <button
                type="button"
                className="header-random-btn"
                onClick={shuffleFlowers}
                disabled={flowers.length < 2}
                title="랜덤 섞기"
                aria-label="랜덤 섞기"
              >
                <Shuffle size={11} aria-hidden />
              </button>
            </div>
          </div>
        </header>

        <main className="main-content main-content--fab">
          {loading ? (
            <div className="loading-state">
              <div className="spinner" />
              <p>불러오는 중...</p>
            </div>
          ) : flowers.length === 0 ? (
            <div className="empty-state">
              <img src={butterflyImg} className="empty-butterfly" alt="" aria-hidden draggable={false} />
              <p>꽃을 등록해보세요!</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">🔍</span>
              <p>검색 결과가 없어요.</p>
            </div>
          ) : (
            <div className="food-grid">
              {filtered.map((flower) => (
                <FlowerCard
                  key={flower.id}
                  flower={flower}
                  onEdit={handleEdit}
                  onRequestDelete={handleRequestDelete}
                  onViewImages={(urls, index) => setViewer({ urls, index })}
                />
              ))}
            </div>
          )}
        </main>

        <button
          className="fab"
          onClick={() => setShowFlowerModal(true)}
          title="꽃 등록"
          aria-label="꽃 등록"
        >
          <Plus size={25} aria-hidden />
        </button>

        {showFlowerModal && (
          <FlowerModal onClose={handleCloseModal} onSave={handleSave} initialData={editFlower} />
        )}

        {viewer?.urls?.length ? (
          <ImageViewerModal
            urls={viewer.urls}
            initialIndex={viewer.index || 0}
            onClose={() => setViewer(null)}
          />
        ) : null}

        {deleteTarget && (
          <ConfirmModal
            message="삭제할까요?"
            cancelText="취소"
            confirmText="삭제"
            danger
            confirmVariant="pink"
            onClose={() => setDeleteTarget(null)}
            onConfirm={handleConfirmDelete}
          />
        )}
      </div>
    </>
  )
}
