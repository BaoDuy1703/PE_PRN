const PAGE_SIZE_OPTIONS = [4, 8, 12, 16]

export default function Pagination({ page, totalPages, onPage, pageSize, onPageSize, t }) {
  return (
    <div className="mt-3 flex flex-wrap items-center justify-center gap-4">
      <div className="flex items-center gap-2">
        <button
          className="px-3 py-1 rounded-lg border border-brand-400 text-brand-600 bg-white/0 hover:bg-brand-50 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={page<=1}
          onClick={()=>onPage(1)}
        >«</button>
        <button
          className="px-3 py-1 rounded-lg border border-brand-400 text-brand-600 bg-white/0 hover:bg-brand-50 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={page<=1}
          onClick={()=>onPage(page-1)}
        >‹</button>
        <span className="text-sm text-brand-600">Page {page}/{totalPages}</span>
        <button
          className="px-3 py-1 rounded-lg border border-brand-400 text-brand-600 bg-white/0 hover:bg-brand-50 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={page>=totalPages}
          onClick={()=>onPage(page+1)}
        >›</button>
        <button
          className="px-3 py-1 rounded-lg border border-brand-400 text-brand-600 bg-white/0 hover:bg-brand-50 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={page>=totalPages}
          onClick={()=>onPage(totalPages)}
        >»</button>
      </div>
      {onPageSize && (
        <label className="flex items-center gap-2 text-sm text-brand-600">
          <span>{t ? t('perPage') : 'per page'}</span>
          <select
            className="rounded-lg border border-brand-300 bg-base-soft px-2 py-1"
            value={pageSize}
            onChange={(e) => {
              const value = Number(e.target.value)
              if (!Number.isNaN(value)) {
                onPageSize(value)
              }
            }}
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  )
}
