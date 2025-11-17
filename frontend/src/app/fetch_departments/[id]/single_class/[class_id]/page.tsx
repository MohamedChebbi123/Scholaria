'use client'

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Adminstrativenavbar from "@/app/components/adminstrativenavbar"
import ProfessorNavbar from "@/app/components/professornavbar"
import Link from 'next/link'

interface User {
  user_id: number
  first_name: string
  last_name: string
  email: string
  role: string
  profile_picture?: string
  joined_at?: string
}

interface ClassInfo {
  class_id: number
  name: string
  capacity: number
  profile_picture: string
  description: string
  users: User[]
}

interface Professor {
  user_id: number
  first_name: string
  last_name: string
  email: string
  subjects: { subject_id: number; subject_name: string }[]
}

interface Room {
  room_id: number
  room_name: string
  type: string
}

interface SessionData {
  session_id: number
  start_time: string
  end_time: string
  day: string
  professor?: Professor
  room?: Room
  subject?: { subject_id: number; subject_name: string }
  professor_id?: number
  room_id?: number
  subject_id?: number
}

export default function SingleClassPage() {
  const { id, class_id } = useParams()
  const router = useRouter()

  const [classInfo, setClassInfo] = useState<ClassInfo | null>(null)
  const [professors, setProfessors] = useState<Professor[]>([])
  const [rooms, setRooms] = useState<Room[]>([])
  const [sessions, setSessions] = useState<SessionData[]>([])
  const [selectedCell, setSelectedCell] = useState<{ day: string, start: string, end: string } | null>(null)
  const [selectedProfessor, setSelectedProfessor] = useState("")
  const [selectedRoom, setSelectedRoom] = useState("")
  const [subjectId, setSubjectId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [role, setRole] = useState<string | null>(null)

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null
  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

  const formatTime = (time: string) => {
    if (!time) return ""
    const [hourStr, minuteStr] = time.split(":")
    const hour = parseInt(hourStr, 10)
    return `${hour}:${minuteStr}`
  }

  const generateTimes = () => {
    const times: string[] = []
    let startMinutes = 8 * 60 + 30
    const endMinutes = 17 * 60 + 30

    while (startMinutes < endMinutes) {
      const end = startMinutes + 90
      const startHour = Math.floor(startMinutes / 60)
      const startMin = startMinutes % 60
      const endHour = Math.floor(end / 60)
      const endMin = end % 60

      const startStr = `${startHour}:${startMin.toString().padStart(2, "0")}`
      const endStr = `${endHour}:${endMin.toString().padStart(2, "0")}`

      times.push(`${startStr} - ${endStr}`)
      startMinutes += 90
    }

    return times
  }

  const times = generateTimes()

  useEffect(() => {
    const storedRole = localStorage.getItem("role")
    setRole(storedRole)

    if (!token) {
      setError("Authentication required. Redirecting to login...")
      setLoading(false)
      router.push("/UserLogin")
      return
    }

    if (!id || !class_id) return

    const fetchData = async () => {
      try {
        setLoading(true)

        const [classRes, profRes, roomRes, sessionsRes] = await Promise.all([
          fetch(`http://127.0.0.1:8001/fetch_class/${class_id}`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`http://127.0.0.1:8003/fetch_professors`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`http://127.0.0.1:8003/fetch_rooms/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`http://127.0.0.1:8003/fetch_sessions/${class_id}`, { headers: { Authorization: `Bearer ${token}` } }),
        ])

        const [classData, profData, roomData, sessionsData] = await Promise.all([
          classRes.json(), profRes.json(), roomRes.json(), sessionsRes.json()
        ])

        setClassInfo(classData)
        setProfessors(Array.isArray(profData) ? profData : [])
        setRooms(Array.isArray(roomData) ? roomData : [])
        setSessions(Array.isArray(sessionsData) ? sessionsData : [])
        // Debug: log sessions returned from API to help verify shape
        console.debug('fetched sessions:', sessionsData)

      } catch (err) {
        console.error("Error fetching data:", err)
        setError((err as Error).message)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [id, class_id, token, router])

  const handleProfessorChange = (professorId: string) => {
    setSelectedProfessor(professorId)
    // Reset subject when professor changes
    setSubjectId(null)
  }

  const handleAddSession = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedCell || !selectedProfessor || !selectedRoom || !subjectId) {
      alert("Please fill all fields")
      return
    }

    const res = await fetch("http://127.0.0.1:8003/add_session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        class_id: parseInt(class_id as string),
        room_id: parseInt(selectedRoom),
        professor_id: parseInt(selectedProfessor),
        subject_id: subjectId,
        start_time: selectedCell.start,
        end_time: selectedCell.end,
        day: selectedCell.day,
      }),
    })

    const data = await res.json().catch(() => ({ detail: "Invalid JSON response" }))
    if (res.ok) {
      alert("✅ Session added successfully!")
      const prof = professors.find(p => p.user_id === parseInt(selectedProfessor))!
      const subj = prof.subjects.find(s => s.subject_id === subjectId)!
      const room = rooms.find(r => r.room_id === parseInt(selectedRoom))!

      setSessions(prev => [...prev, {
        session_id: data.session_id,
        start_time: selectedCell.start,
        end_time: selectedCell.end,
        day: selectedCell.day,
        professor: prof,
        room,
        subject: subj,
      }])
      setSelectedCell(null)
      setSelectedProfessor("")
      setSelectedRoom("")
      setSubjectId(null)
    } else {
      alert(`❌ ${data.detail || "Error adding session"}`)
    }
  }

  const renderSession = (day: string, timeRange: string) => {
    const [start] = timeRange.split(" - ")
    const session = sessions.find(s =>
      s.day.toLowerCase() === day.toLowerCase() &&
      formatTime(s.start_time) === start
    )
    if (!session) {
      return role === "administrative" ? (
        <button
          onClick={() => {
            const [s, e] = timeRange.split(" - ")
            setSelectedCell({ day, start: s, end: e })
          }}
          className="w-full h-full flex items-center justify-center text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors rounded text-2xl font-light"
        >
          +
        </button>
      ) : (
        <span className="text-gray-400 text-xs">—</span>
      )
    }

    // Resolve professor/room/subject whether API returned nested objects or only IDs
    const prof = session.professor ?? (typeof session.professor_id === 'number' ? professors.find(p => p.user_id === session.professor_id) : undefined)
    const room = session.room ?? (typeof session.room_id === 'number' ? rooms.find(r => r.room_id === session.room_id) : undefined)

    let subjectName = session.subject?.subject_name ?? "—"
    if (!session.subject && prof && typeof session.subject_id === 'number') {
      const found = prof.subjects.find(s => s.subject_id === session.subject_id)
      if (found) subjectName = found.subject_name
    }

    const professorName = prof ? `${prof.first_name} ${prof.last_name}` : (typeof session.professor_id === 'number' ? `Professor #${session.professor_id}` : "—")
    const roomName = room?.room_name ?? (typeof session.room_id === 'number' ? `Room #${session.room_id}` : "—")

    return (
      <Link 
        href={`/fetch_departments/${id}/single_class/${class_id}/single_session/${session.session_id}`}
        className="block h-full"
      >
        <div className="bg-gradient-to-br from-blue-100 to-indigo-100 rounded-lg p-3 text-sm h-full hover:from-blue-200 hover:to-indigo-200 transition-all cursor-pointer shadow-sm hover:shadow-md">
          <div className="font-semibold text-blue-700 mb-1">{subjectName}</div>
          <div className="text-gray-700 text-xs mb-1">👤 {professorName}</div>
          <div className="text-gray-600 text-xs">📍 {roomName}</div>
        </div>
      </Link>
    )
  }

  return (
    <>
      {role === "professor" && <ProfessorNavbar />}
      {role === "administrative" && <Adminstrativenavbar />}

      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 py-10 px-4">
        {loading ? (
          <div className="py-16 text-center">
            <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-700">Loading class details...</p>
          </div>
        ) : error ? (
          <div className="max-w-2xl mx-auto mt-16 text-center">
            <div className="bg-white rounded-xl shadow-sm border border-red-200 p-8">
              <p className="text-red-600 text-lg font-medium">{error}</p>
            </div>
          </div>
        ) : classInfo ? (
          <div className="container mx-auto max-w-7xl">
            {/* Breadcrumb */}
            <nav className="mb-6 flex items-center gap-2 text-sm text-gray-600 bg-white px-4 py-3 rounded-lg shadow-sm">
              <Link href="/fetch_departments" className="hover:text-blue-600 transition-colors">Departments</Link>
              <span className="text-gray-400">›</span>
              <Link href={`/fetch_departments/${id}`} className="hover:text-blue-600 transition-colors">Department</Link>
              <span className="text-gray-400">›</span>
              <span className="text-gray-900 font-medium">{classInfo.name}</span>
            </nav>

            {/* Class Header Section */}
            <div className="mb-8">
              <div className="text-center mb-6">
                <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-800 via-blue-800 to-purple-800">
                  {classInfo.name}
                </h1>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="flex flex-col md:flex-row gap-6 items-start">
                  <div className="w-full md:w-64 h-48 flex-shrink-0">
                    <img
                      src={classInfo.profile_picture || "/default.png"}
                      alt={classInfo.name}
                      className="w-full h-full object-cover rounded-lg"
                    />
                  </div>
                  <div className="flex-1">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-100">
                        <p className="text-sm text-gray-600 mb-1">Capacity</p>
                        <p className="text-2xl font-bold text-blue-600">{classInfo.capacity}</p>
                      </div>
                      <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-4 border border-purple-100">
                        <p className="text-sm text-gray-600 mb-1">Total Students</p>
                        <p className="text-2xl font-bold text-purple-600">{classInfo.users.length}</p>
                      </div>
                    </div>
                    {classInfo.description && (
                      <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-500 mb-1">Description</p>
                        <p className="text-gray-700">{classInfo.description}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Students Section */}
            <div className="mb-8">
              <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-800 via-blue-800 to-purple-800 mb-4 text-center">
                Students
              </h2>
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                {classInfo.users.length === 0 ? (
                  <div className="text-center py-16">
                    <svg className="w-24 h-24 text-gray-300 mx-auto mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    <h3 className="text-2xl font-semibold text-gray-400 mb-2">No Students Found</h3>
                    <p className="text-gray-500">No students are enrolled in this class yet.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Username</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Full name</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {classInfo.users.map((user, index) => (
                          <tr key={user.user_id} className={`${index % 2 === 1 ? 'bg-gray-50' : 'bg-white'} hover:bg-gray-100 transition-colors`}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                {user.profile_picture ? (
                                  <img className="h-10 w-10 rounded-full object-cover" src={user.profile_picture} alt={`${user.first_name} ${user.last_name}`} />
                                ) : (
                                  <div className="h-10 w-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
                                    {user.first_name.charAt(0)}{user.last_name.charAt(0)}
                                  </div>
                                )}
                                <div className="ml-4">
                                  <div className="text-sm font-medium text-gray-900">{user.first_name?.toLowerCase() || 'user'}</div>
                                  <div className="text-sm text-gray-500">{user.role}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.first_name} {user.last_name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.email}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">{user.role}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* Schedule Section */}
            <div className="mb-8">
              <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-800 via-blue-800 to-purple-800 mb-4 text-center">
                Weekly Schedule
              </h2>
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full table-fixed border-collapse text-sm">
                    <thead>
                      <tr className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                        <th className="border border-blue-500 px-3 py-3 font-semibold w-32">Time</th>
                        {days.map(day => (
                          <th key={day} className="border border-blue-500 px-3 py-3 font-semibold text-left">{day}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {times.map((time, idx) => (
                        <tr key={time} className="hover:bg-blue-50 transition-colors">
                          <td className="border border-gray-300 px-3 py-3 font-medium text-gray-700 bg-gray-50 text-center">{time}</td>
                          {days.map(day => (
                            <td key={`${day}-${time}`} className="border border-gray-300 px-2 py-2 align-top">
                              {renderSession(day, time)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Add Session Modal */}
            {selectedCell && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <form onSubmit={handleAddSession} className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md">
                  <h2 className="text-2xl font-bold mb-2 text-gray-800 text-center">
                    Add Session
                  </h2>
                  <p className="text-center text-gray-600 mb-6">
                    {selectedCell.day} • {selectedCell.start} - {selectedCell.end}
                  </p>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Professor</label>
                      <select
                        value={selectedProfessor}
                        onChange={(e) => handleProfessorChange(e.target.value)}
                        className="block w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      >
                        <option value="">Select Professor</option>
                        {professors.map(p => (
                          <option key={p.user_id} value={p.user_id}>
                            {p.first_name} {p.last_name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {selectedProfessor && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                        <select
                          value={subjectId || ""}
                          onChange={(e) => setSubjectId(e.target.value ? parseInt(e.target.value) : null)}
                          className="block w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        >
                          <option value="">Select Subject</option>
                          {professors.find(p => p.user_id === parseInt(selectedProfessor))?.subjects.map(subject => (
                            <option key={subject.subject_id} value={subject.subject_id}>
                              {subject.subject_name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Room</label>
                      <select
                        value={selectedRoom}
                        onChange={(e) => setSelectedRoom(e.target.value)}
                        className="block w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                      >
                        <option value="">Select Room</option>
                        {rooms.map(r => <option key={r.room_id} value={r.room_id}>{r.room_name} ({r.type})</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="flex gap-3 mt-6">
                    <button 
                      type="submit" 
                      className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold px-6 py-3 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg"
                    >
                      Save Session
                    </button>
                    <button 
                      type="button" 
                      onClick={() => setSelectedCell(null)} 
                      className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-semibold px-6 py-3 rounded-lg transition-all duration-200"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            
          </div>
        ) : null}
      </div>
    </>
  )
}
