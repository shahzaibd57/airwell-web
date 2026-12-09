"use client";
import { Fragment, useEffect, useRef, useState } from 'react';
import { Plus, Pencil, Archive, RefreshCw, X, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { api } from '@/lib/client';
import { formatMoney, leadTransitions, orderTransitions } from '@/lib/commerce';
import { defaultSettings } from '@/lib/catalog';
const titles = {
  services: 'Services',
  products: 'Spare parts',
  categories: 'Categories',
  leads: 'Bookings & enquiries',
  orders: 'Orders',
  reviews: 'Customer reviews',
  settings: 'Business settings',
  audit: 'Audit log'
};
const common = [
  ['name', 'Name'],
  ['slug', 'URL slug'],
  ['image', 'Image URL'],
  ['category', 'Category'],
  ['description', 'Full description', 'textarea'],
  ['featured', 'Featured on homepage', 'boolean'],
  ['status', 'Status', 'select', ['draft', 'published', 'archived']]
];
const fields = {
  services: [
    ...common,
    ['shortDescription', 'Short description', 'textarea'],
    ['priceMinor', 'Starting price (minor units; blank = quote)', 'nullable'],
    ['duration', 'Duration'],
    ['inclusions', 'Included work (one per line)', 'list'],
    ['exclusions', 'Excluded work (one per line)', 'list']
  ],
  products: [
    ...common,
    ['sku', 'SKU'],
    ['brand', 'Brand'],
    ['modelNumber', 'Model / part number'],
    ['galleryImages', 'Additional product images (one local path or HTTPS URL per line)', 'list'],
    ['technicalSpecifications', 'Technical specifications (one label: value per line)', 'list'],
    ['compatibility', 'Compatibility', 'textarea'],
    ['warranty', 'Product-specific warranty conditions', 'textarea'],
    ['returnConditions', 'Product-specific return conditions', 'textarea'],
    ['deliveryCoverage', 'Delivery coverage for this product', 'textarea'],
    ['deliveryEstimate', 'Estimated delivery timing for this product', 'textarea'],
    ['priceMinor', 'Price (minor units)', 'number'],
    ['stock', 'Stock quantity', 'number']
  ],
  categories: [['name', 'Name'], ['type', 'Type', 'select', ['service', 'product']]],
  reviews: [
    ['name', 'Customer name'],
    ['role', 'Customer description'],
    ['quote', 'Review text', 'textarea'],
    ['rating', 'Rating (1–5)', 'number'],
    ['verified', 'Verified review', 'boolean'],
    ['published', 'Publish on website', 'boolean']
  ],
  settings: [
    ['brand', 'Business name'],
    ['tagline', 'Tagline'],
    ['phone', 'Public phone'],
    ['email', 'Public email'],
    ['hours', 'Opening hours (confirmed business hours)'],
    ['address', 'Business address'],
    ['areas', 'Service areas (one per line)', 'list'],
    ['deliveryAreas', 'Delivery coverage areas (one per line)', 'list'],
    ['deliveryEstimate', 'Typical delivery estimate (only if verified)', 'textarea'],
    ['companyStory', 'Company story — genuine business history (public plain text)', 'textarea'],
    ['teamIntroduction', 'Team introduction — actual people and roles (public plain text)', 'textarea'],
    ['qualifications', 'Qualifications and certifications (one per line)', 'list'],
    ['qualificationsVerified', 'I have checked evidence for every qualification listed above', 'boolean'],
    ['brandPartners', 'Genuine brand partnerships (one per line)', 'list'],
    ['partnershipsVerified', 'I have confirmed the listed partnership agreements and permission to name these brands', 'boolean'],
    ['currency', 'Currency', 'select', ['PKR']],
    ['shippingMinor', 'Flat shipping cost (minor units)', 'number'],
    ['demoMode', 'Show demo warning (turn off only after reviewing business data)', 'boolean'],
    ['privacyPolicy', 'Privacy policy — approved plain text', 'textarea'],
    ['termsPolicy', 'Terms and conditions — approved plain text', 'textarea'],
    ['shippingPolicy', 'Shipping policy — approved plain text', 'textarea'],
    ['refundPolicy', 'Returns and refunds — approved plain text', 'textarea'],
    ['policiesApproved', 'The business owner has approved all four policies', 'boolean'],
    ['bookingsEnabled', 'Accept real service booking requests', 'boolean'],
    ['checkoutEnabled', 'Accept real cash-on-delivery orders', 'boolean']
  ]
};
const editable = entity => Boolean(fields[entity]);
const editableCreate = entity => editable(entity) && entity !== 'settings';

function Editor({ entity, row, onClose, onSaved }) {
  const initial = entity === 'settings' ? { ...defaultSettings, ...row } : row || {};
  const [form, setForm] = useState(() => Object.fromEntries(fields[entity].map(([key, , type, options]) => [
    key,
    type === 'list' ? (initial[key] || []).join('\n') : type === 'boolean' ? !!initial[key] : initial[key] ?? (type === 'select' ? options[0] : type === 'number' ? '0' : '')
  ])));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const errorRef = useRef(null);
  useEffect(() => {
    if (!error) return;
    errorRef.current?.focus({ preventScroll: true });
    errorRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [error]);
  function set(key, value) {
    setForm(previous => ({ ...previous, [key]: value }));
    setFieldErrors(previous => ({ ...previous, [key]: [] }));
  }
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setFieldErrors({});
    const body = Object.fromEntries(fields[entity].map(([key, , type]) => [
      key,
      type === 'list' ? String(form[key]).split('\n').map(x => x.trim()).filter(Boolean) : type === 'nullable' ? form[key] === '' ? null : Number(form[key]) : type === 'number' ? Number(form[key]) : form[key]
    ]));
    if (entity === 'products' && row?._id)
      body.expectedStock = row.stock;
    try {
      await api(`/api/admin/${entity}${row?._id ? '/' + row._id : entity === 'settings' ? '/main' : ''}`, { method: row?._id || entity === 'settings' ? 'PATCH' : 'POST', body });
      onSaved();
    }
catch (e) {
      const errors = e.fieldErrors || {};
      setFieldErrors(errors);
      const invalidFields = fields[entity].filter(([key]) => errors[key]?.length);
      const message = invalidFields.map(([key, label]) => `${label}: ${errors[key][0]}`).join(' ');
      setError(message || e.message);
      setBusy(false);
    }
  }
  return <form className="admin-editor form-stack" onSubmit={submit}>
    <div className="admin-editor-head">
      <h2 tabIndex={-1}>{row?._id ? 'Edit' : entity === 'settings' ? 'Update' : 'Create'} {titles[entity].toLowerCase()}</h2>
      <button type="button" className="icon-btn" aria-label="Close editor" onClick={onClose}><X /></button>
    </div>
    {entity === 'settings'
      ? <p className="hint">Update your business details below. Enter your actual working schedule in Opening hours. Keep booking and checkout switched off until you are ready.</p>
     : ['services', 'products'].includes(entity)
       ? <p className="hint">Use genuine business details only and review the record before publishing. Money is stored in minor units (PKR 1 = 100 paisa); images can use a local /images/ path or an HTTPS URL.</p>
       : <p className="hint">Review these details carefully before saving. Do not add unverified claims or customer information.</p>}
    {error && <p className="error" role="alert" tabIndex={-1} ref={errorRef}>{error}</p>}
    <div className="form-grid">
      {fields[entity].map(([key, label, type, options]) => <Fragment key={key}>
        {entity === 'settings' && key === 'companyStory' && <div className="span-2 admin-field-section">
          <h3>Company profile & trust</h3>
          <p className="hint">Optional public content. Use real information only. Qualifications and partnerships remain hidden until confirmed below. Leave anything you cannot verify empty.</p>
        </div>}
        {entity === 'settings' && key === 'currency' && <div className="span-2 admin-field-section"><h3>Store & availability settings</h3></div>}
        <label
        className={type === 'boolean' ? 'check-label' : type === 'textarea' || type === 'list' ? 'span-2' : ''}
        key={key}
      >
        {type === 'boolean' ? <>
          <input name={key} type="checkbox" checked={form[key]} aria-invalid={Boolean(fieldErrors[key]?.length)} aria-describedby={fieldErrors[key]?.length ? `${entity}-${key}-error` : undefined} onChange={event => set(key, event.target.checked)}/>
          {label}
        </> : <>
          {label}
          {type === 'select' ? <select name={key} value={form[key]} aria-invalid={Boolean(fieldErrors[key]?.length)} aria-describedby={fieldErrors[key]?.length ? `${entity}-${key}-error` : undefined} onChange={event => set(key, event.target.value)}>
            {options.map(value => <option key={value}>{value}</option>)}
          </select> : type === 'textarea' || type === 'list' ? <textarea
            name={key}
            aria-invalid={Boolean(fieldErrors[key]?.length)}
            aria-describedby={fieldErrors[key]?.length ? `${entity}-${key}-error` : undefined}
            rows={key.endsWith('Policy') ? 6 : 3}
            value={form[key]}
            onChange={event => set(key, event.target.value)}
          /> : <input
            name={key}
            aria-invalid={Boolean(fieldErrors[key]?.length)}
            aria-describedby={fieldErrors[key]?.length ? `${entity}-${key}-error` : undefined}
            type={type === 'number' || type === 'nullable' ? 'number' : 'text'}
            value={form[key]}
            placeholder={key === 'hours' ? 'Example: Monday–Saturday, 9:00 AM–6:00 PM' : key === 'slug' ? 'ac-repair' : key === 'image' ? '/images/repair.jpg' : undefined}
            min={type === 'number' || type === 'nullable' ? 0 : undefined}
            step={type === 'number' || type === 'nullable' ? 1 : undefined}
            readOnly={Boolean(row?._id && ['slug', 'sku'].includes(key))}
            onChange={event => set(key, event.target.value)}
          />}
        </>}
        {fieldErrors[key]?.length > 0 && <small className="field-error" id={`${entity}-${key}-error`}>{fieldErrors[key][0]}</small>}
      </label></Fragment>)}
    </div>
    <div className="button-row">
      <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
      <button className="btn btn-outline" type="button" onClick={onClose}>Cancel</button>
    </div>
  </form>;
}

function RequestEditor({ entity, row, onClose, onSaved }) {
  const [status, setStatus] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const old = entity === 'orders' ? row.orderStatus : row.status;
  const next = (entity === 'orders' ? orderTransitions : leadTransitions)[old] || [];
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api(`/api/admin/${entity}/${row._id}`, {
        method: 'PATCH',
        body: { ...(status ? { status } : {}), ...(entity === 'leads' && note ? { note } : {}) }
      });
      onSaved();
    }
catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }
  return <form className="admin-editor form-stack" onSubmit={submit}><div className="admin-editor-head"><h2>{entity === 'orders' ? 'Order' : 'Booking'} details</h2><button className="icon-btn" type="button" onClick={onClose} aria-label="Close"><X /></button></div><p className="reference">{row.reference}</p>{entity === 'orders' ? <><p><strong>Customer:</strong> {row.customer.name} · {row.customer.phone}</p><p>{row.customer.email}</p><p>{row.customer.address}, {row.customer.city} {row.customer.postalCode}</p><p>{row.customer.instructions}</p><p><strong>Items</strong></p>{row.items.map(i => <p key={i.sku}>{i.name} × {i.qty} — {formatMoney(i.unitPriceMinor * i.qty, row.currency)}</p>)}<p><strong>Order total:</strong> {formatMoney(row.totalMinor, row.currency)} · {row.paymentStatus}</p></> : <><p><strong>Customer:</strong> {row.name} · {row.phone}</p><p>{row.email} {row.address}</p><p><strong>Service:</strong> {row.serviceName} · {row.preferredDate || 'No date requested'}</p><p>{row.message || 'No additional description'}</p><p><strong>Notes:</strong></p>{row.notes?.map((n, i) => <p key={i}>{n}</p>)}</>}<p><strong>Current status:</strong> {old}</p><label>Change status<select value={status} onChange={e => setStatus(e.target.value)}><option value="">No change</option>{next.map(s => <option key={s}>{s}</option>)}</select></label>{entity === 'leads' && <label>Internal note<textarea rows={3} value={note} onChange={e => setNote(e.target.value)}/></label>}{status === 'cancelled' && entity === 'orders' && <p className="hint">Cancelling restores inventory atomically.</p>}{status === 'delivered' && <p className="hint">Mark delivered only after confirming cash payment was received.</p>}<h3>Status history</h3>{row.history?.map((h, i) => <small key={i}>{h.status} · {new Date(h.at).toLocaleString()} · {h.by}</small>)}{error && <p className="error">{error}</p>}<button disabled={busy || (!status && !note)} className="btn btn-primary">{busy ? 'Saving…' : 'Save changes'}</button></form>;
}

function columns(entity, row) {
  if (entity === 'services')
    return [row.name, row.category, row.priceMinor == null ? 'Quote' : formatMoney(row.priceMinor), row.status];
  if (entity === 'products')
    return [row.name, row.sku, formatMoney(row.priceMinor), String(row.stock), row.status];
  if (entity === 'categories')
    return [row.name, row.type];
  if (entity === 'reviews')
    return [row.name, String(row.rating), row.verified ? 'Verified' : 'Unverified', row.published ? 'Published' : 'Draft'];
  if (entity === 'leads')
    return [row.reference.slice(0, 14) + '…', row.name, row.productName || row.serviceName, row.status];
  if (entity === 'orders')
    return [row.reference.slice(0, 14) + '…', row.customer.name, formatMoney(row.totalMinor, row.currency), row.paymentStatus, row.orderStatus];
  if (entity === 'audit')
    return [row.actor, row.action, row.entity, new Date(row.createdAt).toLocaleString()];
  return [row.brand, row.email, row.demoMode ? 'Demo' : 'Live'];
}
const headers = {
  services: ['Name', 'Category', 'Starting price', 'Status'],
  products: ['Name', 'SKU', 'Price', 'Stock', 'Status'],
  categories: ['Name', 'Type'],
  reviews: ['Customer', 'Rating', 'Verification', 'Status'],
  leads: ['Reference', 'Customer', 'Service / product', 'Status'],
  orders: ['Reference', 'Customer', 'Total', 'Payment', 'Status'],
  audit: ['Actor', 'Action', 'Resource', 'Date'],
  settings: ['Business', 'Email', 'Mode']
};

export default function AdminResource({ entity }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [applied, setApplied] = useState('');
  const [page, setPage] = useState(1);
  const [edit, setEdit] = useState(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);
  const editorRef = useRef(null);

  function focusEditor() {
    const editor = editorRef.current;
    if (!editor) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    editor.scrollIntoView({ block: 'start', behavior: reducedMotion ? 'instant' : 'smooth' });
    editor.querySelector('h2')?.focus({ preventScroll: true });
  }

  function openEditor(row) {
    setEdit(row);
    setEditing(true);
    // Repeated clicks should reveal the existing form without losing unsaved edits.
    if (editing) focusEditor();
  }

  useEffect(() => {
    if (editing) focusEditor();
  }, [editing, edit?._id]);
  useEffect(() => {
    const ctrl = new AbortController();
    setLoading(true);
    setError('');
    api(`/api/admin/${entity}?${new URLSearchParams({ q: applied, page: String(page) })}`, { signal: ctrl.signal }).then(setData).catch(e => {
      if (e.name !== 'AbortError')
        setError(e.message);
    }).finally(() => {
      if (!ctrl.signal.aborted)
        setLoading(false);
    });
    return () => ctrl.abort();
  }, [entity, applied, page, refresh]);
  const reload = () => setRefresh(v => v + 1);
  const close = () => {
    setEdit(null);
    setEditing(false);
  };
  const saved = () => {
    close();
    reload();
  };
  async function remove(row) {
    if (!window.confirm(`Archive or remove ${row.name || 'this record'}?`))
      return;
    try {
      await api(`/api/admin/${entity}/${row._id}`, { method: 'DELETE' });
      reload();
    }
catch (e) {
      setError(e.message);
    }
  }
  const canRemove = ['services', 'products', 'categories', 'reviews'].includes(entity);
  return <><div className="admin-heading"><div><span className="eyebrow">Manage business</span><h1>{titles[entity]}</h1><p>{entity === 'leads' ? 'Review service requests and update booking status.' : entity === 'orders' ? 'Manage fulfilment, payment collection and inventory.' : 'Manage your website records.'}</p></div>{(editableCreate(entity) || entity === 'settings') && <button className="btn btn-primary" type="button" disabled={loading || (entity === 'settings' && Boolean(error))} aria-expanded={editing} aria-controls="resource-editor" onClick={() => {
    openEditor(entity === 'settings' ? data?.items?.[0] || {} : null);
  }}><Plus size={18}/>{loading ? 'Loading…' : entity === 'settings' ? 'Edit settings' : 'Add new'}</button>}</div>{editing && <div id="resource-editor" ref={editorRef}>{editable(entity) ? <Editor key={edit?._id || 'new'} entity={entity} row={edit} onClose={close} onSaved={saved}/> : <RequestEditor entity={entity} row={edit} onClose={close} onSaved={saved}/>}</div>}<section className="admin-panel"><div className="admin-toolbar">{entity !== 'settings' && <form onSubmit={e => {
    e.preventDefault();
    setPage(1);
    setApplied(search);
  }}><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search records…" aria-label="Search records"/><button className="btn btn-outline" type="submit"><Search size={16}/> Search</button></form>}<button className="btn btn-outline" onClick={reload}><RefreshCw size={16}/> Refresh</button></div>{error && <p className="error" role="alert">{error}</p>}{loading ? <p>Loading records…</p> : <><div className="table-scroll"><table><thead><tr>{headers[entity].map(h => <th key={h}>{h}</th>)}{entity !== 'audit' && <th>Actions</th>}</tr></thead><tbody>{data?.items.map(row => <tr key={row._id}>{columns(entity, row).map((c, i) => <td key={i}>{c}</td>)}{entity !== 'audit' && <td><div className="table-actions"><button className="icon-btn" onClick={() => {
    openEditor(row);
  }} aria-label="Edit or view record"><Pencil size={17}/></button>{canRemove && <button className="icon-btn" onClick={() => remove(row)} aria-label="Archive or remove record"><Archive size={17}/></button>}</div></td>}</tr>)}</tbody></table></div>{!data?.items.length && <p className="hint">No records yet.</p>}<div className="pagination"><button className="icon-btn" onClick={() => setPage(x => x - 1)} disabled={page === 1} aria-label="Previous page"><ChevronLeft /></button><span>Page {page} of {Math.max(1, Math.ceil((data?.total || 0) / 50))}</span><button className="icon-btn" onClick={() => setPage(x => x + 1)} disabled={page * 50 >= (data?.total || 0)} aria-label="Next page"><ChevronRight /></button></div></>}</section></>;
}
