import React, { useEffect, useRef, useState } from 'react'
import {
  createStudent,
  deleteStudent,
  getErrorMessage,
  getStudents,
  updateStudent
} from './api.js'

const emptyForm = { name: '', email: '', age: '', role: 'student' }

function getImage(student) {
  return student.imageUrl || student.profileImage || student.image || ''
}

function App() {
  const [students, setStudents] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [selectedImage, setSelectedImage] = useState(null)
  const [preview, setPreview] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const fileInput = useRef(null)

  async function loadStudents() {
    setLoading(true)
    setError('')
    try {
      const response = await getStudents()
      setStudents(Array.isArray(response.data) ? response.data : [])
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadStudents()
  }, [])

  useEffect(() => {
    if (!selectedImage) {
      setPreview('')
      return undefined
    }
    const objectUrl = URL.createObjectURL(selectedImage)
    setPreview(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [selectedImage])

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  function handleImage(event) {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file.')
      event.target.value = ''
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be 5 MB or less.')
      event.target.value = ''
      return
    }
    setError('')
    setSelectedImage(file)
  }

  function resetForm() {
    setForm(emptyForm)
    setSelectedImage(null)
    setEditingId(null)
    if (fileInput.current) fileInput.current.value = ''
  }

  function startEdit(student) {
    setEditingId(student._id)
    setForm({
      name: student.name || '',
      email: student.email || '',
      age: student.age ?? '',
      role: student.role || 'student'
    })
    setSelectedImage(null)
    if (fileInput.current) fileInput.current.value = ''
    setError('')
    setNotice('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    setSaving(true)

    const data = new FormData()
    data.append('name', form.name.trim())
    data.append('email', form.email.trim())
    data.append('age', form.age)
    data.append('role', form.role)
    if (selectedImage) data.append('image', selectedImage)

    try {
      if (editingId) {
        await updateStudent(editingId, data)
        setNotice('Student details updated successfully.')
      } else {
        await createStudent(data)
        setNotice('Student added successfully.')
      }
      resetForm()
      await loadStudents()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(student) {
    const confirmed = window.confirm(`Delete ${student.name}'s record?`)
    if (!confirmed) return
    setDeletingId(student._id)
    setError('')
    setNotice('')
    try {
      await deleteStudent(student._id)
      setStudents((current) => current.filter((item) => item._id !== student._id))
      setNotice('Student deleted successfully.')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <main className="app-shell">
      <header className="navbar">
        <a className="brand" href="/">
          <span className="brand-icon">p</span>
          <span>pulseworks</span>
        </a>
        <span className="nav-label">STUDENT MANAGEMENT</span>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">YOUR CAMPUS, CONNECTED</p>
          <h1>Every student.<br /><span>One place.</span></h1>
          <p className="hero-copy">Create, manage and view student profiles in one simple directory.</p>
        </div>
        <div className="hero-note">
          <span className="online-dot" />
          <span><strong>{students.length}</strong> {students.length === 1 ? 'student' : 'students'}<br />in your directory</span>
        </div>
      </section>

      <div className="dashboard">
        <form className="card student-form" onSubmit={handleSubmit}>
          <div className="card-heading">
            <span className="heading-icon">{editingId ? '✎' : '+'}</span>
            <div>
              <h2>{editingId ? 'Edit student' : 'Add new student'}</h2>
              <p>{editingId ? 'Update the student profile details.' : 'Create a new student profile.'}</p>
            </div>
          </div>

          <label htmlFor="name">Full name</label>
          <input id="name" name="name" placeholder="e.g. Alex Morgan" value={form.name} onChange={handleChange} required />

          <label htmlFor="email">Email address</label>
          <input id="email" name="email" type="email" placeholder="alex@example.com" value={form.email} onChange={handleChange} required />

          <div className="form-row">
            <div>
              <label htmlFor="age">Age</label>
              <input id="age" name="age" type="number" min="0" max="120" placeholder="e.g. 20" value={form.age} onChange={handleChange} required />
            </div>
            <div>
              <label htmlFor="role">Role</label>
              <select id="role" name="role" value={form.role} onChange={handleChange}>
                <option value="student">Student</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          <label htmlFor="image">Profile image <span className="optional">(optional, max 5 MB)</span></label>
          <div className="image-picker">
            <input ref={fileInput} id="image" type="file" accept="image/*" onChange={handleImage} />
            {preview && <img className="preview-image" src={preview} alt="Selected profile preview" />}
          </div>
          {editingId && <p className="hint">Choose a new image only if you want to replace the current one.</p>}

          {error && <p className="error-message" role="alert">{error}</p>}
          {notice && <p className="success-message" role="status">{notice}</p>}
          <button className="submit-button" type="submit" disabled={saving}>
            {saving ? 'Saving...' : editingId ? 'Save changes' : 'Add student'} <span>→</span>
          </button>
          {editingId && <button className="cancel-button" type="button" onClick={resetForm}>Cancel editing</button>}
          <p className="form-footnote">Student images are uploaded through your backend to Cloudinary.</p>
        </form>

        <section className="card directory">
          <div className="directory-heading">
            <div>
              <p className="eyebrow">STUDENT DIRECTORY</p>
              <h2>All students <span className="count">{students.length}</span></h2>
            </div>
            <button className="refresh-button" type="button" onClick={loadStudents} disabled={loading} aria-label="Refresh students">↻</button>
          </div>

          {loading ? <p className="empty-message">Loading students...</p> : students.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">✳</span>
              <h3>Your directory starts here</h3>
              <p>Add your first student using the form.</p>
            </div>
          ) : (
            <ul className="student-list">
              {students.map((student) => {
                const image = getImage(student)
                return (
                  <li className="student-row" key={student._id}>
                    {image
                      ? <img className="avatar photo" src={image} alt={`${student.name} profile`} />
                      : <span className="avatar">{student.name?.charAt(0)?.toUpperCase() || '?'}</span>}
                    <div className="student-info">
                      <strong>{student.name}</strong>
                      <span>{student.email}</span>
                    </div>
                    <div className="student-meta">
                      <span className="role-tag">{student.role || 'student'}</span>
                      <span className="age">{student.age ?? '—'} yrs</span>
                    </div>
                    <div className="row-actions">
                      <button className="edit-button" type="button" onClick={() => startEdit(student)} aria-label={`Edit ${student.name}`}>Edit</button>
                      <button className="delete-button" type="button" onClick={() => handleDelete(student)} disabled={deletingId === student._id} aria-label={`Delete ${student.name}`}>{deletingId === student._id ? '…' : '×'}</button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
      <footer>GROW TOGETHER. LEARN TOGETHER.</footer>
    </main>
  )
}

export default App