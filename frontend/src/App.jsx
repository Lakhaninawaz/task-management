import { useCallback, useEffect, useState } from 'react'
import './App.css'

const USER_ID_STORAGE_KEY = 'task-management-user-id'

const getOrCreateUserId = () => {
  if (typeof window === 'undefined') {
    return ''
  }

  const existingUserId = window.localStorage.getItem(USER_ID_STORAGE_KEY)

  if (existingUserId) {
    return existingUserId
  }

  const generatedUserId =
    window.crypto?.randomUUID?.() ??
    `${Date.now()}-${Math.random().toString(16).slice(2)}`

  window.localStorage.setItem(USER_ID_STORAGE_KEY, generatedUserId)

  return generatedUserId
}

const formatDateTime = (value) => {
  if (!value) {
    return 'Unknown'
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Unknown'
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function App() {
  const [userId] = useState(getOrCreateUserId)
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [createForm, setCreateForm] = useState({
    title: '',
    description: '',
    status: 'pending',
  })
  const [editForm, setEditForm] = useState({
    id: '',
    title: '',
    description: '',
    status: 'pending',
  })

  const clearFeedback = () => {
    setMessage('')
    setError('')
  }

  const getTasks = useCallback(async () => {
    clearFeedback()
    setLoading(true)

    if (!userId) {
      setError('Unable to create a user id for this browser.')
      setLoading(false)
      return
    }

    try {
      const response = await fetch(`/task/getTask?userId=${encodeURIComponent(userId)}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch tasks')
      }

      setTasks(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message || 'Failed to fetch tasks')
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    getTasks()
  }, [getTasks])

  const handleCreate = async (event) => {
    event.preventDefault()
    clearFeedback()
    setSubmitting(true)

    try {
      const response = await fetch('/task/addTask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...createForm, userId }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to add task')
      }

      setCreateForm({ title: '', description: '', status: 'pending' })
      setMessage('Task created successfully.')
      await getTasks()
    } catch (err) {
      setError(err.message || 'Failed to add task')
    } finally {
      setSubmitting(false)
    }
  }

  const handleUpdate = async (event) => {
    event.preventDefault()
    clearFeedback()
    setSubmitting(true)

    try {
      const response = await fetch('/task/updateTask', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...editForm, userId }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update task')
      }

      setMessage('Task updated successfully.')
      setEditForm({ id: '', title: '', description: '', status: 'pending' })
      await getTasks()
    } catch (err) {
      setError(err.message || 'Failed to update task')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    clearFeedback()
    setSubmitting(true)

    try {
      const response = await fetch('/task/deleteTask', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, userId }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete task')
      }

      setMessage('Task deleted successfully.')
      await getTasks()
    } catch (err) {
      setError(err.message || 'Failed to delete task')
    } finally {
      setSubmitting(false)
    }
  }

  const selectTaskForEdit = (task) => {
    setEditForm({
      id: task._id,
      title: task.title || '',
      description: task.description || '',
      status: task.status || 'pending',
    })
    clearFeedback()
  }

  return (
    <main className="app-shell">
      <header>
        <h1>Task Management</h1>
        <p>Manage tasks using your backend API.</p>
        <p className="user-id">Current user: {userId || 'Unavailable'}</p>
      </header>

      {(message || error) && (
        <div className={`feedback ${error ? 'error' : 'success'}`}>
          {error || message}
        </div>
      )}

      <section className="forms-grid">
        <form className="card" onSubmit={handleCreate}>
          <h2>Add Task</h2>
          <label>
            Title
            <input
              type="text"
              value={createForm.title}
              onChange={(event) =>
                setCreateForm((prev) => ({ ...prev, title: event.target.value }))
              }
              required
            />
          </label>
          <label>
            Description
            <textarea
              value={createForm.description}
              onChange={(event) =>
                setCreateForm((prev) => ({ ...prev, description: event.target.value }))
              }
              rows="3"
            />
          </label>
          <label>
            Status
            <select
              value={createForm.status}
              onChange={(event) =>
                setCreateForm((prev) => ({ ...prev, status: event.target.value }))
              }
            >
              <option value="pending">pending</option>
              <option value="completed">completed</option>
            </select>
          </label>
          <button type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : 'Add Task'}
          </button>
        </form>

        <form className="card" onSubmit={handleUpdate}>
          <h2>Update Task</h2>
          <label>
            Task ID
            <input
              type="text"
              value={editForm.id}
              onChange={(event) =>
                setEditForm((prev) => ({ ...prev, id: event.target.value }))
              }
              required
              placeholder="Select task below or paste id"
            />
          </label>
          <label>
            Title
            <input
              type="text"
              value={editForm.title}
              onChange={(event) =>
                setEditForm((prev) => ({ ...prev, title: event.target.value }))
              }
              required
            />
          </label>
          <label>
            Description
            <textarea
              value={editForm.description}
              onChange={(event) =>
                setEditForm((prev) => ({ ...prev, description: event.target.value }))
              }
              rows="3"
            />
          </label>
          <label>
            Status
            <select
              value={editForm.status}
              onChange={(event) =>
                setEditForm((prev) => ({ ...prev, status: event.target.value }))
              }
            >
              <option value="pending">pending</option>
              <option value="completed">completed</option>
            </select>
          </label>
          <button type="submit" disabled={submitting || !editForm.id}>
            {submitting ? 'Updating...' : 'Update Task'}
          </button>
        </form>
      </section>

      <section className="card task-list">
        <div className="list-header">
          <h2>All Tasks</h2>
          <button type="button" onClick={getTasks} disabled={loading || submitting}>
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </div>

        {loading ? (
          <p>Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <p>No tasks found.</p>
        ) : (
          <ul>
            {tasks.map((task) => (
              <li key={task._id}>
                <div>
                  <strong>{task.title}</strong>
                  <p>{task.description || 'No description'}</p>
                  <small>Status: {task.status}</small>
                  <small>ID: {task._id}</small>
                  <small>Created: {formatDateTime(task.createdAt)}</small>
                  <small>Updated: {formatDateTime(task.updatedAt)}</small>
                </div>
                <div className="row-actions">
                  <button type="button" onClick={() => selectTaskForEdit(task)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="danger"
                    onClick={() => handleDelete(task._id)}
                    disabled={submitting}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}

export default App
