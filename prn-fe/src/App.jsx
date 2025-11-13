import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from './lib/api'
import { Card, Button } from './components/Kit'
import PostForm from './components/ProductForm'
import PostTable from './components/ProductTable'
import Modal from './components/Modal'
import Toast from './components/Toast'
import Pagination from './components/Pagination'
import { makeT } from './i18n'
import SparkleCursor from './components/SparkleCursor'

export default function App() {
  // theme & lang
  const [lang, setLang] = useState(localStorage.getItem('lang') || 'vi')
  const t = makeT(lang)
  
  useEffect(() => { localStorage.setItem('lang', lang) }, [lang])

  // data
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [toast, setToast] = useState({ open: false, msg: '', type: 'success' })
  const [openCreate, setOpenCreate] = useState(false)
  const [editing, setEditing] = useState(null)
  const [confirm, setConfirm] = useState(null)

  // filters
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [sort, setSort] = useState('created-desc')

  // paging
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(8)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await api.listPosts()
      setItems(data)
    } catch {
      setToast({ open: true, msg: t('loadErr'), type: 'error' })
    } finally {
      setLoading(false)
    }
  }, [t])
  useEffect(() => { load() }, [load])

  const filtered = useMemo(() => {
    let list = items
    const q = query.trim().toLowerCase()
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      )
    }

    const start = startDate ? new Date(startDate) : null
    const end = endDate ? new Date(endDate) : null
    if (start && !Number.isNaN(start.getTime())) {
      list = list.filter((p) => {
        if (!p.createdAt) return false
        const created = new Date(p.createdAt)
        if (Number.isNaN(created.getTime())) return false
        return created >= start
      })
    }
    if (end && !Number.isNaN(end.getTime())) {
      const endOfDay = new Date(end)
      endOfDay.setHours(23, 59, 59, 999)
      list = list.filter((p) => {
        if (!p.createdAt) return false
        const created = new Date(p.createdAt)
        if (Number.isNaN(created.getTime())) return false
        return created <= endOfDay
      })
    }

    if (sort === 'created-desc') {
      list = [...list].sort((a, b) => {
        const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0
        const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0
        return bTime - aTime
      })
    }

    if (sort === 'created-asc') {
      list = [...list].sort((a, b) => {
        const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0
        const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0
        return aTime - bTime
      })
    }

    if (sort === 'name-asc') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name))
    }

    if (sort === 'name-desc') {
      list = [...list].sort((a, b) => b.name.localeCompare(a.name))
    }

    return list
  }, [items, query, startDate, endDate, sort])

  // reset page khi điều kiện lọc đổi
  useEffect(() => { setPage(1) }, [query, startDate, endDate, sort, items])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const pageItems = useMemo(() => {
    const start = (page - 1) * pageSize
    return filtered.slice(start, start + pageSize)
  }, [filtered, page, pageSize])

  async function createPost(payload) {
    try {
      await api.createPost(payload)
      setOpenCreate(false)
      setToast({ open: true, msg: t('createdOk'), type: 'success' })
      load()
    } catch {
      setToast({ open: true, msg: t('createdErr'), type: 'error' })
    }
  }

  async function updatePost(payload) {
    try {
      await api.updatePost(editing.id, payload)
      setEditing(null)
      setToast({ open: true, msg: t('updatedOk'), type: 'success' })
      load()
    } catch {
      setToast({ open: true, msg: t('updatedErr'), type: 'error' })
    }
  }

  async function deletePostConfirm() {
    try {
      await api.deletePost(confirm.id)
      setConfirm(null)
      setToast({ open: true, msg: t('deletedOk'), type: 'success' })
      load()
    } catch {
      setToast({ open: true, msg: t('deletedErr'), type: 'error' })
    }
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 backdrop-blur bg-gradient-to-r from-brand-650 to-brand-700 border-b border-base-line">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="text-2xl font-bold tracking-tight text-white">{t('title')}
          </div>
          {/* Controls: theme + language */}
          <div className="flex items-center gap-2">
            <select
              className="bg-base-soft border border-base-line rounded-xl px-2 py-1"
              value={lang}
              onChange={e=>setLang(e.target.value)}
              aria-label={t('language')}
            >
              <option value="vi">Tiếng Việt</option>
              <option value="en">English</option>
            </select>

          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-5">
        

        {/* Filters (phiên bản gọn – chuẩn responsive) */}
      <Card>
        <div className="card-hover relative p-4">
          <div className="p-4">
            <div className="mb-3 flex items-center gap-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="h-5 w-5 text-brand-700"
              >
                <path d="M2.628 1.601C5.028 1.206 7.49 1 10 1s4.973.206 7.372.601a.75.75 0 01.628.74v2.288a2.25 2.25 0 01-.659 1.59l-4.682 4.683a2.25 2.25 0 00-.659 1.59v3.037c0 .684-.31 1.33-.844 1.757l-1.937 1.55A.75.75 0 018 18.25v-5.757a2.25 2.25 0 00-.659-1.59L2.659 6.22A2.25 2.25 0 012 4.629V2.34a.75.75 0 01.628-.74z" />
              </svg>
              <div className="text-lg text-brand-700">{t('filters')}</div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="min-w-[160px] flex-1">
                <label className="mb-1 block text-xs text-base-mute">{t('startDate')}</label>
                <input
                  className="w-full rounded-xl border border-brand-300 bg-base-soft px-3 py-2"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>

              <div className="min-w-[160px] flex-1">
                <label className="mb-1 block text-xs text-base-mute">{t('endDate')}</label>
                <input
                  className="w-full rounded-xl border border-brand-300 bg-base-soft px-3 py-2"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>

              <div className="min-w-[180px] flex-1">
                <label className="mb-1 block text-xs text-base-mute">{t('sort')}</label>
                <select
                  className="w-full rounded-xl border border-brand-300 bg-base-soft px-3 py-2"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  <option value="created-desc">{t('sortCreatedDesc')}</option>
                  <option value="created-asc">{t('sortCreatedAsc')}</option>
                  <option value="name-asc">{t('sortNameAsc')}</option>
                  <option value="name-desc">{t('sortNameDesc')}</option>
                </select>
              </div>
            </div>
          </div>

          <img
            src="/ảnhgiohang.png"
            alt="Shopping Cart"
            className="absolute bottom-1 right-4 h-auto w-36 select-none"
          />
        </div>
      </Card>

{/* Search + quick actions */}
        
      <div className="p-3 flex flex-col gap-3 md:flex-row md:items-center md:justify-end">
  {/* Thay đổi bắt đầu từ đây */}
  <div className="relative w-full md:w-auto"> {/* 1. Container giờ là 'relative' */}
    
    {/* 2. Bọc icon trong một div để định vị 'absolute' */}
    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        fill="none" 
        viewBox="0 0 24 24" 
        strokeWidth={1.5} 
        stroke="currentColor" 
        className="h-5 w-5 text-gray-400" // Đổi màu cho dễ nhìn hơn
      >
        <path 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" 
        />
      </svg>
    </div>

    <input
      // 3. Thêm padding bên trái (pl-10) để chữ không đè lên icon
      className="w-full md:w-[360px] border border-brand-400 rounded-xl py-2 pl-10 pr-3 outline-none focus:ring-2 focus:ring-brand-650"
      placeholder={t('search')}
      value={query}
      onChange={e => setQuery(e.target.value)}
    />
  </div>
  {/* Phần còn lại giữ nguyên */}
  <div className="flex items-center gap-2">
    <Button onClick={() => setOpenCreate(true)} className="border border-brand-650 bg-brand-700">{t('add')}</Button>
  </div>
</div>
    
  {/* Table */}
        {loading ? (
          <Card>
            <div className="p-6 animate-pulse space-y-4">
              <div className="h-6 bg-base-soft rounded-xl" />
              <div className="h-6 bg-base-soft rounded-xl" />
              <div className="h-6 bg-base-soft rounded-xl" />
            </div>
          </Card>
        ) : (
          <>
            <PostTable
              t={t}
              items={pageItems}
              onEdit={setEditing}
              onDelete={setConfirm}
              lang={lang}
            />
            <Pagination
              page={page}
              totalPages={totalPages}
              onPage={(p)=>setPage(Math.max(1, Math.min(totalPages, p)))}
              pageSize={pageSize}
              onPageSize={(n)=>{ setPageSize(n); setPage(1) }}
              t={t}
            />
          </>
        )}
      </main>

      {/* Create */}
      <Modal open={openCreate} onClose={() => setOpenCreate(false)} title={t('createTitle')}>
        <PostForm t={t} onSubmit={createPost} />
      </Modal>

      {/* Edit */}
      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={t('editTitle')}
        footer={(
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setEditing(null)}>{t('cancel')}</Button>
          </div>
        )}
      >
        {editing && <PostForm t={t} initial={editing} onSubmit={updatePost} />}
      </Modal>

      {/* Confirm delete */}
      <Modal
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title={t('confirmDelete')}
        footer={(
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setConfirm(null)}>{t('later')}</Button>
            <Button variant="danger" onClick={deletePostConfirm}>{t('delete')}</Button>
          </div>
        )}
      >
        {confirm && (
          <div className="text-base-mute">
            {lang === 'vi'
              ? <>Bạn chắc chắn muốn xoá bài viết <span className="text-base-text">{confirm.name}</span>?</>
              : <>Are you sure to delete post <span className="text-base-text">{confirm.name}</span>?</>}
          </div>
        )}
      </Modal>

      <Toast
        open={toast.open}
        message={toast.msg}
        type={toast.type}
        onClose={() => setToast(t => ({ ...t, open: false }))}
      />

      {/* Hiệu ứng lấp lánh theo chuột */}
      <SparkleCursor />
    </div>
  )
}
