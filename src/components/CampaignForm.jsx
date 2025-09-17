import React, { useEffect, useState } from 'react'
import apiClient, { authHeaders } from '../lib/api'

const emptyForm = {
  Name: '',
  Description: '',
  StartDate: '',
  EndDate: '',
  DiscountType: 'percent',
  DiscountValue: '',
  Status: 'Draft'
}

export default function CampaignForm() {
  const [form, setForm] = useState(emptyForm)
  const [campaigns, setCampaigns] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)
  const [itemLoading, setItemLoading] = useState({})
  const [highlightedId, setHighlightedId] = useState(null)

  useEffect(() => {
    fetchCampaigns()
  }, [])

  async function fetchCampaigns() {
    setLoading(true)
    setError(null)
    try {
      const res = await apiClient.get('/campaigns', { headers: authHeaders() })
      // backend returns an array of campaigns with snake_case fields; map to UI model
      const data = Array.isArray(res.data)
        ? res.data.map(mapFromBackend)
        : []
      setCampaigns(data)
    } catch (err) {
      setError('Failed to fetch campaigns')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      // map frontend form to backend payload (snake_case)
      const payload = {
        name: form.Name,
        description: form.Description,
        start_date: form.StartDate || null,
        end_date: form.EndDate || null,
        discount_type: form.DiscountType,
        discount_value: Number(form.DiscountValue),
        status: form.Status
      }

      if (editingId) {
        // update existing campaign
        await apiClient.put(`/campaigns/${editingId}`, payload, { headers: authHeaders() })
        setEditingId(null)
      } else {
        // create new campaign
        await apiClient.post('/campaigns', payload, { headers: authHeaders() })
      }

      setForm(emptyForm)
      await fetchCampaigns()
    } catch (err) {
      setError('Failed to create campaign')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  function handleEdit(c) {
    setEditingId(c.campaign_id)
    setForm({
      Name: c.Name || '',
      Description: c.Description || '',
      StartDate: c.StartDate || '',
      EndDate: c.EndDate || '',
      DiscountType: c.DiscountType || 'percent',
      DiscountValue: c.DiscountValue || '',
      Status: c.Status || 'Draft'
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleDelete(id) {
    if (!confirm('Delete this campaign? This cannot be undone.')) return
    setItemLoading(prev => ({ ...prev, [id]: { ...(prev[id]||{}), deleting: true } }))
    setError(null)
    try {
      await apiClient.delete(`/campaigns/${id}`, { headers: authHeaders() })
      setNotice({ type: 'success', text: 'Campaign deleted' })
      await fetchCampaigns()
    } catch (err) {
      setError('Failed to delete campaign')
      console.error(err)
      setNotice({ type: 'error', text: 'Failed to delete campaign' })
    } finally {
      setItemLoading(prev => ({ ...prev, [id]: { ...(prev[id]||{}), deleting: false } }))
    }
  }

  async function handlePublish(id) {
    if (!confirm('Publish this campaign now?')) return
    setItemLoading(prev => ({ ...prev, [id]: { ...(prev[id]||{}), publishing: true } }))
    setError(null)
    try {
      await apiClient.post(`/publishCampaign/${id}`, null, { headers: authHeaders() })
      setNotice({ type: 'success', text: 'Campaign published' })
      // briefly highlight the newly published card
      setHighlightedId(id)
      setTimeout(() => setHighlightedId(null), 2200)
      await fetchCampaigns()
    } catch (err) {
      setError('Failed to publish campaign')
      console.error(err)
      setNotice({ type: 'error', text: 'Failed to publish campaign' })
    } finally {
      setItemLoading(prev => ({ ...prev, [id]: { ...(prev[id]||{}), publishing: false } }))
    }
  }

  useEffect(()=>{
    if (notice) {
      const t = setTimeout(()=>setNotice(null), 3500)
      return ()=>clearTimeout(t)
    }
  },[notice])

  return (
    <div className="campaign-form">
      <div className="layout">
        <div className="left-column">
          <div className="card">
            <div className="card-inner">
              {notice && <div className={`notice ${notice.type==='error'?'error':'success'}`}>{notice.text}</div>}
              {error && <div className="notice error">{error}</div>}
              <form onSubmit={handleSubmit} className="form">
        <div className="row">
          <div className="field">
            <div className="field-label"><span className="label-icon">{/* note icon */}
              <svg className="icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7 7h10M7 11h6" stroke="#0b1220" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/><rect x="3" y="3" width="18" height="18" rx="2" stroke="#0b1220" strokeWidth="1.2"/></svg>
            </span>Name</div>
            <div className="field-input"><input value={form.Name} onChange={e=>setForm({...form, Name: e.target.value})} required /></div>
          </div>
          <div className="field">
            <div className="field-label"><span className="label-icon">{/* calendar */}
              <svg className="icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="5" width="18" height="16" rx="2" stroke="#0b1220" strokeWidth="1.2"/><path d="M16 3v4M8 3v4M3 11h18" stroke="#0b1220" strokeWidth="1.2" strokeLinecap="round"/></svg>
            </span>StartDate</div>
            <div className="field-input"><input type="date" value={form.StartDate} onChange={e=>setForm({...form, StartDate: e.target.value})} required /></div>
          </div>
        </div>
          <div className="field">
            <div className="field-label"><span className="label-icon">{/* description */}
              <svg className="icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7 7h10M7 11h10M7 15h6" stroke="#0b1220" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </span>Description</div>
            <div className="field-input"><textarea value={form.Description} onChange={e=>setForm({...form, Description: e.target.value})} /></div>
          </div>
        <div className="row">
          <div className="field">
            <div className="field-label"><span className="label-icon">{/* end */}
              <svg className="icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="5" width="18" height="16" rx="2" stroke="#0b1220" strokeWidth="1.2"/><path d="M3 11h18" stroke="#0b1220" strokeWidth="1.2" strokeLinecap="round"/></svg>
            </span>EndDate</div>
            <div className="field-input"><input type="date" value={form.EndDate} onChange={e=>setForm({...form, EndDate: e.target.value})} required /></div>
          </div>
          <div className="field">
            <div className="field-label"><span className="label-icon">{/* tag */}
              <svg className="icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20.59 13.41L13 5.83 5.41 13.41 11 19h8v-5.59z" stroke="#0b1220" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </span>DiscountType</div>
            <div className="field-input"><select value={form.DiscountType} onChange={e=>setForm({...form, DiscountType: e.target.value})}>
              <option value="percent">Percentage</option>
              <option value="fixed">Fixed</option>
            </select></div>
          </div>
        </div>
        <div className="row">
          <div className="field">
            <div className="field-label"><span className="label-icon">{/* dollar */}
              <svg className="icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 1v22" stroke="#0b1220" strokeWidth="1.4" strokeLinecap="round"/><path d="M17 5H9.5a3.5 3.5 0 000 7H14a3.5 3.5 0 010 7H6" stroke="#0b1220" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </span>DiscountValue</div>
            <div className="field-input"><input type="number" value={form.DiscountValue} onChange={e=>setForm({...form, DiscountValue: e.target.value})} required /></div>
          </div>
          <div className="field">
            <div className="field-label"><span className="label-icon">{/* flag */}
              <svg className="icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 3v18" stroke="#0b1220" strokeWidth="1.4" strokeLinecap="round"/><path d="M19 7s-3 1-6 1-6-1-6-1v10s3-1 6-1 6 1 6 1V7z" stroke="#0b1220" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </span>Status</div>
            <div className="field-input"><select value={form.Status} onChange={e=>setForm({...form, Status: e.target.value})}>
              <option>Draft</option>
              <option>Active</option>
              <option>Expired</option>
            </select></div>
          </div>
        </div>
        <div className="actions">
                <button className="btn btn-primary" type="submit" disabled={loading}>
                  {loading && <span className="btn-spinner" />} 
                  {editingId ? 'Update Campaign' : 'Create Campaign'}
                </button>
                <button className="btn btn-ghost" type="button" onClick={fetchCampaigns} disabled={loading}>Refresh</button>
        </div>
              </form>
            </div>
          </div>
        </div>

        <div className="right-column">
          <div className="card">
            <h2 style={{marginTop:0}}>Campaigns</h2>
            {loading && <p>Loading...</p>}
            {error && <p className="error">{error}</p>}
            <div className="campaigns-grid">
              {campaigns.map((c,i) => (
                <div className={`campaign-card ${highlightedId===c.campaign_id? 'highlight':''}`} key={c.campaign_id || c.Name} style={{animationDelay:`${i*60}ms`}}>
                  <div className="card-accent" />
                  <div className="card-body">
                    <div className="card-head">
                      <h3 className="card-title">{c.Name}</h3>
                      <div className="discount-badge">{c.DiscountType==='percent' ? `${c.DiscountValue}%` : `₹${c.DiscountValue}`}</div>
                    </div>

                    <div className="meta-row" style={{marginTop:6}}>
                      <div className="badge">ID {c.campaign_id}</div>
                      <div className={`pill status-${(c.Status||'').toLowerCase()}`}>{c.Status}</div>
                    </div>

                    <div className="campaign-meta truncated" style={{marginTop:10}}>{c.Description}</div>

                    <div className="card-foot">
                      <div className="meta-small">📅 {c.StartDate} → {c.EndDate}</div>
                      <div className="actions-inline">
                        <button className="btn btn-ghost" onClick={()=>handleEdit(c)} disabled={loading}>Edit</button>
                        <button className="btn btn-danger" onClick={()=>handleDelete(c.campaign_id)} disabled={itemLoading[c.campaign_id]?.deleting}>{itemLoading[c.campaign_id]?.deleting ? <span className="spinner"/> : 'Delete'}</button>
                        <button className="btn btn-publish" onClick={()=>handlePublish(c.campaign_id)} disabled={itemLoading[c.campaign_id]?.publishing}>{itemLoading[c.campaign_id]?.publishing ? <span className="btn-spinner"/> : 'Publish'}</button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Helper: convert backend (snake_case) to frontend model
function mapFromBackend(b) {
  return {
    campaign_id: b.campaign_id,
    Name: b.name,
    Description: b.description,
    StartDate: b.start_date,
    EndDate: b.end_date,
    DiscountType: b.discount_type,
    DiscountValue: b.discount_value,
    Status: b.status
  }
}
