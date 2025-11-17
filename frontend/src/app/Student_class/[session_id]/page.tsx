'use client'
import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import Studentnavbar from "../../components/studentnavbar"

interface SessionDetail {
  session_id: number
  class_id: number
  room_id: number
  professor_id: number
  subject_id: number
  start_time: string
  end_time: string
  day: string
}

interface AbsenceInfo {
  session_id: number
  class_id: number
  class_name: string
  subject: string
  professor_name: string
  room_name: string
  day: string
  start_time: string
  end_time: string
  absence_status: "recorded" | "not_recorded"
  is_absent: boolean | null
  date: string | null
  absence_id?: number
  message?: string
}

export default function SessionDetailPage() {
  const router = useRouter()
  const params = useParams()
  const session_id = params?.session_id as string
  
  const [role, setRole] = useState<string>("")
  const [session, setSession] = useState<SessionDetail | null>(null)
  const [absenceInfo, setAbsenceInfo] = useState<AbsenceInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>("")

  useEffect(() => {
    const fetchSessionDetail = async () => {
      const token = localStorage.getItem("token")
      const storedRole = localStorage.getItem("role")

      if (!token) return router.push("/UserLogin")
      setRole(storedRole || "")

      try {
        const response = await fetch(`http://localhost:8003/fetch_single_session_for_student/${session_id}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        
        if (!response.ok) throw new Error("Failed to fetch session details")
        
        const data: SessionDetail = await response.json()
        setSession(data)

        // Fetch absence information
        const absenceResponse = await fetch(
          `http://localhost:8004/absences/class_for_student/${data.class_id}/session/${session_id}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        )

        if (absenceResponse.ok) {
          const absenceData: AbsenceInfo = await absenceResponse.json()
          setAbsenceInfo(absenceData)
        }
      } catch (err) {
        console.error(err)
        setError("Unable to fetch session details")
      } finally {
        setLoading(false)
      }
    }

    if (session_id) {
      fetchSessionDetail()
    }
  }, [session_id, router])

  if (loading) {
    return (
      <>
        {role === "student" && <Studentnavbar />}
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 py-10 px-4">
          <div className="py-16 text-center">
            <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-700 font-medium">Loading session details...</p>
          </div>
        </div>
      </>
    )
  }

  if (error || !session) {
    return (
      <>
        {role === "student" && <Studentnavbar />}
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 py-10 px-4">
          <div className="max-w-2xl mx-auto mt-16 text-center">
            <div className="bg-white rounded-xl shadow-sm border border-red-200 p-8">
              <div className="text-red-500 text-5xl mb-4">⚠️</div>
              <h2 className="text-xl font-semibold text-gray-800 mb-2">Unable to Load Session</h2>
              <p className="text-gray-600">{error || "Session not found"}</p>
              <button
                onClick={() => router.push("/Student_class")}
                className="mt-6 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Back to Schedule
              </button>
            </div>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      {role === "student" && <Studentnavbar />}
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 py-10 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Header */}
          <div className="mb-6">
            <button
              onClick={() => router.push("/Student_class")}
              className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium transition-colors mb-4"
            >
              <span>←</span>
              <span>Back to Schedule</span>
            </button>
            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-800 via-blue-800 to-purple-800">
              Session Details
            </h1>
          </div>

          {/* Session Detail Card */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-8 text-white">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-3xl">📚</span>
                <h2 className="text-2xl font-bold">Session Information</h2>
              </div>
              <p className="text-blue-100 text-sm">Session ID: {session.session_id}</p>
            </div>

            <div className="p-6 space-y-6">
              {/* Absence Status Banner */}
              {absenceInfo && (
                <div className={`rounded-lg p-5 border-2 ${
                  absenceInfo.absence_status === "not_recorded"
                    ? "bg-gray-50 border-gray-300"
                    : absenceInfo.is_absent
                    ? "bg-red-50 border-red-300"
                    : "bg-green-50 border-green-300"
                }`}>
                  <div className="flex items-start gap-4">
                    <div className="text-4xl">
                      {absenceInfo.absence_status === "not_recorded"
                        ? "⏳"
                        : absenceInfo.is_absent
                        ? "❌"
                        : "✅"}
                    </div>
                    <div className="flex-1">
                      <h3 className={`text-xl font-bold mb-1 ${
                        absenceInfo.absence_status === "not_recorded"
                          ? "text-gray-800"
                          : absenceInfo.is_absent
                          ? "text-red-800"
                          : "text-green-800"
                      }`}>
                        {absenceInfo.absence_status === "not_recorded"
                          ? "Attendance Not Recorded"
                          : absenceInfo.is_absent
                          ? "Marked as Absent"
                          : "Marked as Present"}
                      </h3>
                      <p className={`text-sm ${
                        absenceInfo.absence_status === "not_recorded"
                          ? "text-gray-600"
                          : absenceInfo.is_absent
                          ? "text-red-700"
                          : "text-green-700"
                      }`}>
                        {absenceInfo.absence_status === "not_recorded"
                          ? absenceInfo.message || "The professor has not taken attendance for this session yet."
                          : absenceInfo.is_absent
                          ? `You were marked absent on ${absenceInfo.date ? new Date(absenceInfo.date).toLocaleDateString() : "this session"}.`
                          : `You were marked present on ${absenceInfo.date ? new Date(absenceInfo.date).toLocaleDateString() : "this session"}.`}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Session Details from Absence Info */}
              {absenceInfo && (
                <div className="space-y-4">
                  <h3 className="text-xl font-bold text-gray-800 border-b pb-2">Session Details</h3>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-2xl">📚</span>
                        <h3 className="font-semibold text-gray-800">Subject</h3>
                      </div>
                      <p className="text-lg text-gray-700 ml-8">{absenceInfo.subject}</p>
                    </div>

                    <div className="bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-100 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-2xl">🏫</span>
                        <h3 className="font-semibold text-gray-800">Class</h3>
                      </div>
                      <p className="text-lg text-gray-700 ml-8">{absenceInfo.class_name}</p>
                    </div>

                    <div className="bg-gradient-to-br from-green-50 to-teal-50 border border-green-100 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-2xl">👨‍🏫</span>
                        <h3 className="font-semibold text-gray-800">Professor</h3>
                      </div>
                      <p className="text-lg text-gray-700 ml-8">{absenceInfo.professor_name}</p>
                    </div>

                    <div className="bg-gradient-to-br from-orange-50 to-yellow-50 border border-orange-100 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-2xl">🚪</span>
                        <h3 className="font-semibold text-gray-800">Room</h3>
                      </div>
                      <p className="text-lg text-gray-700 ml-8">{absenceInfo.room_name}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Time Information */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">📅</span>
                    <h3 className="font-semibold text-gray-800">Day</h3>
                  </div>
                  <p className="text-lg text-gray-700 ml-8">{absenceInfo?.day || session.day}</p>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-100 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">🕐</span>
                    <h3 className="font-semibold text-gray-800">Time</h3>
                  </div>
                  <p className="text-lg text-gray-700 ml-8">{absenceInfo?.start_time || session.start_time} - {absenceInfo?.end_time || session.end_time}</p>
                </div>
              </div>

              {/* IDs Information */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">🏫</span>
                    <h3 className="font-semibold text-gray-800">Class ID</h3>
                  </div>
                  <p className="text-lg text-gray-700 ml-8">{session.class_id}</p>
                </div>

                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">🚪</span>
                    <h3 className="font-semibold text-gray-800">Room ID</h3>
                  </div>
                  <p className="text-lg text-gray-700 ml-8">{session.room_id}</p>
                </div>

                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">👨‍🏫</span>
                    <h3 className="font-semibold text-gray-800">Professor ID</h3>
                  </div>
                  <p className="text-lg text-gray-700 ml-8">{session.professor_id}</p>
                </div>

                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">📖</span>
                    <h3 className="font-semibold text-gray-800">Subject ID</h3>
                  </div>
                  <p className="text-lg text-gray-700 ml-8">{session.subject_id}</p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => router.push("/Student_class")}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Back to Schedule
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}