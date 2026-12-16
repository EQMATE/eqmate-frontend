import SearchSuggestions from '../../components/common/SearchSuggestions'
import { useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import searchIcon from '../../assets/member/catalog/EQmateIconSearch.svg'
import clearIcon from '../../assets/member/catalog/ClearSearch.svg'
import infoIcon from '../../assets/member/catalog/permission-info.svg'
import filterIcon from '../../assets/member/catalog/Frame.svg'
import emptyIcon from '../../assets/member/filters/equipment-empty.svg'
import sortIcon from '../../assets/member/catalog/SortUpDown.svg'
import CatalogFilterSheet from '../../features/equipment/components/CatalogFilterSheet'
import { catalogAvailableStock, emptyFilters, equipmentCategories, equipmentOwnerClubs, matchesCatalogFilters, readCatalogFilters, writeCatalogFilters } from '../../features/equipment/catalog-filters'
import type { CatalogFilters } from '../../features/equipment/catalog-filters'
import checkIcon from '../../assets/member/catalog/CheckCircle.svg'
import { borrowingAccess } from '../../features/borrowing/guest-policy'
import { photographyClub, popular, searchableEquipment } from '../../features/equipment/catalog'
import { readReservations, readBorrowingCase, scoreBlocked } from '../../features/borrowing/booking-policy'

export default function SearchPage() {
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [showSheet, setShowSheet] = useState(false)
  const filters = readCatalogFilters(params)
  const sort = params.get('sort') === 'name' ? 'name' : 'latest'
  const previewCase = params.get('case')
  const caseQuery = previewCase ? `?case=${encodeURIComponent(previewCase)}` : ''
  const restricted = scoreBlocked(readBorrowingCase(previewCase))
  const detailState = { catalogSearch: location.search }
  const search = params.get('q') ?? ''
  const query = search.trim().toLowerCase()
  const hasFilters = filters.scope !== 'all' || filters.stock !== 'all' || filters.club || filters.category
    || filters.date || filters.normalOnly || filters.includeBlocked
  const reservations = readReservations()
  const matches = searchableEquipment.filter((item) => matchesCatalogFilters(item, filters, restricted, reservations)
    && [item.name, item.id, item.club ?? photographyClub, ...(item.searchTerms ?? [])].some((value) => value.toLowerCase().includes(query)),
  )
  const results = sort === 'name' ? matches.toSorted((left, right) => left.name.localeCompare(right.name, 'th')) : matches

  function changeParam(name: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    setParams(next, { replace: true })
  }

  function searchFor(value: string) {
    changeParam('q', value)
  }

  function applyFilters(filters: CatalogFilters) {
    const next = new URLSearchParams(params)
    writeCatalogFilters(next, filters)
    next.delete('filters')
    setShowSheet(false)
    setParams(next, { replace: true })
  }

  function closeFilters() {
    setShowSheet(false)
    if (params.has('filters')) changeParam('filters', '')
  }

  function clearSearch() {
    const next = new URLSearchParams(params)
    next.delete('q')
    writeCatalogFilters(next, emptyFilters)
    setParams(next, { replace: true })
  }

  const sortSelect = <select aria-label="เรียงลำดับ" value={sort} onChange={(event) => changeParam('sort', event.target.value === 'name' ? 'name' : '')}><option value="latest">ล่าสุด</option><option value="name">ชื่ออุปกรณ์</option></select>
  const compact = Boolean(query && !results.length)

  return (
    <div className="member-catalog" data-searching={Boolean(query)} data-compact={compact}>
      <div className="member-search-row">
        <div className="member-search">
          <button type="button" aria-label="เลือกคำค้นหาอุปกรณ์" onClick={() => setShowSuggestions(true)}><img src={searchIcon} alt="" /></button>
          <input type="search" aria-label="ค้นหาอุปกรณ์" placeholder="ค้นหาอุปกรณ์..." value={search} onChange={(event) => searchFor(event.target.value)} />
          {search && <button type="button" aria-label="ล้างคำค้น" onClick={() => searchFor('')}><img src={clearIcon} alt="" /></button>}
        </div>
        <button className="member-icon-button" aria-label="ตัวกรอง" onClick={() => setShowSheet(true)}><img src={filterIcon} alt="" /></button>
      </div>
      {!search && !hasFilters && (
        <section aria-labelledby="popular">
          <div className="member-section-title">
            <h2 id="popular">อุปกรณ์ยอดนิยม</h2>
            <a href="#equipment-results">ดูทั้งหมด</a>
          </div>
          <ul className="member-popular">
            {popular.map((item) => (
              <li key={item.id}><Link to={`/member/equipment/${item.id}${caseQuery}`} state={detailState}><img src={item.image} alt="" />{item.name}</Link></li>
            ))}
          </ul>
        </section>
      )}
      <section aria-labelledby="equipment-results">
        <div className="member-section-title"><h2 id="equipment-results">{search ? 'ผลการค้นหา' : 'รายการอุปกรณ์'}</h2><span className={compact ? 'sr-only' : undefined} aria-live="polite">{results.length} รายการ</span></div>
        {compact ? <div className="member-catalog-filters member-empty-filters">
          <button aria-pressed={!hasFilters} onClick={() => applyFilters(emptyFilters)}>ทั้งหมด</button>
          <button aria-pressed={filters.stock === 'ready'} onClick={() => applyFilters({ ...filters, stock: filters.stock === 'ready' ? 'all' : 'ready' })}>พร้อมให้ยืม</button>
          {sortSelect}
        </div> : <div className="member-catalog-filters">
          <button aria-pressed={filters.scope === 'eligible' && filters.stock === 'ready'} onClick={() => {
            const active = filters.scope === 'eligible' && filters.stock === 'ready'
            applyFilters({ ...filters, scope: active ? 'all' : 'eligible', stock: active ? 'all' : 'ready' })
          }}>ยืมได้สำหรับฉัน</button>
          <select aria-label="ชมรม" value={filters.club} onChange={(event) => applyFilters({ ...filters, club: event.target.value })}><option value="">ชมรม</option>{equipmentOwnerClubs.map((club) => <option key={club}>{club}</option>)}</select>
          <select aria-label="หมวดหมู่" value={filters.category} onChange={(event) => applyFilters({ ...filters, category: event.target.value })}><option value="">หมวดหมู่</option>{equipmentCategories.map((category) => <option key={category}>{category}</option>)}</select>
        </div>}
        {hasFilters && <button className="member-borrow-link" onClick={() => applyFilters(emptyFilters)}>ล้างตัวกรอง</button>}
        {restricted && <aside className="member-catalog-permission" role="status">
          <strong>ไม่สามารถส่งคำขอยืมใหม่ได้</strong>{' '}
          <Link className="underline" to={`/member/reliability-score${caseQuery}`}>ดูคะแนนและข้อจำกัด</Link>
        </aside>}
        {!!results.length && <div className="member-section-title member-results-title"><h3>{search ? 'อุปกรณ์ที่พบ' : 'อุปกรณ์ทั้งหมด'}</h3><div className="member-sort-control"><img src={sortIcon} alt="" />{sortSelect}</div></div>}
        {results.length ? <ul className="member-equipment-list">{results.map((item) => {
          const detailPath = `/member/equipment/${item.id}${caseQuery}`
          const available = catalogAvailableStock(item, filters.date, reservations)
          const permitted = !restricted && borrowingAccess(item.id) !== 'blocked'
          const status = item.available && !available ? 'ไม่พร้อมให้ยืม' : item.status
          return (
            <li key={item.id} className="member-equipment-card">
              <Link className="member-equipment-image" to={detailPath} state={detailState} aria-label={item.name}><img src={item.image} alt="" /></Link>
              <div className="member-equipment-info">
                <div className="member-equipment-heading"><Link to={detailPath} state={detailState}>{item.name}</Link><span data-available={available > 0}>{status}</span></div>
                <p>{item.club ?? photographyClub} · #{item.id}</p>
                {restricted ? <p>สิทธิ์การยืมถูกระงับ</p> : !permitted ? <p>เฉพาะสมาชิกชมรม</p>
                  : <p className="member-eligible"><img src={checkIcon} alt="" />{item.permission === 'special' ? 'ต้องรออนุมัติพิเศษ' : 'คุณมีสิทธิ์ยืม'}</p>}
                <p>จำนวนพร้อมใช้</p>
                <div className="member-equipment-quantity"><strong>{available}/{item.total} ชิ้น</strong>{available > 0 && permitted ? <Link className="member-borrow-link" to={detailPath} state={detailState}>เลือกยืม</Link> : <button disabled>เลือกยืม</button>}</div>
              </div>
            </li>
          )
        })}</ul> : <div className="member-catalog-empty member-catalog-no-results">
          <span><img src={emptyIcon} alt="" /></span>
          <h3>{search ? `ไม่พบอุปกรณ์ “${search}”` : 'ไม่พบอุปกรณ์'}</h3>
          <p>ลองเปลี่ยนคำค้นหา หรือล้างตัวกรอง</p>
          <div className="member-flow-actions">
            <button className="member-flow-primary" onClick={clearSearch}>ล้างคำค้นหา</button>
            <button onClick={() => setShowSheet(true)}>ปรับตัวกรอง</button>
          </div>
        </div>}
        {!!results.length && !restricted && <aside className="member-catalog-permission"><strong><img src={infoIcon} alt="" />เกี่ยวกับสิทธิ์การยืม</strong><p>อุปกรณ์ที่มีจำนวนพร้อมใช้อาจมีข้อจำกัดเฉพาะชมรม โปรดตรวจสอบสิทธิ์และเงื่อนไขก่อนส่งคำขอยืม</p></aside>}
      </section>
      {showSuggestions && <SearchSuggestions title="ค้นหาอุปกรณ์"
        terms={['แบตเตอรี่สำรองกล้อง', 'กล้อง', 'โดรน']}
        onSelect={(term) => { searchFor(term); setShowSuggestions(false) }}
        onClose={() => setShowSuggestions(false)}
      />}
      {(showSheet || params.get('filters') === '1') && <CatalogFilterSheet initial={filters} onClose={closeFilters} onApply={applyFilters} />}
    </div>
  )
}
