'use client'

import { useEffect, useState } from "react"
import Directive_navbar from "../components/directive_navbar"
import Link from "next/link"

export default function DirectorPage() {
  const [role, setRole] = useState<string | null>(null)
  const [departments, setDepartments] = useState<any[]>([])
  const [classesList, setClassesList] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const savedRole = localStorage.getItem("role")
    setRole(savedRole)

    if (savedRole === "director") {
      fetchDepartments()
      fetchClasses()
    } else {
      setLoading(false)
    }
  }, [])

  const fetchDepartments = async () => {
    try {
      const token = localStorage.getItem("token")

      const res = await fetch("http://127.0.0.1:8001/fetch_department_for_director", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      const data = await res.json()
      setDepartments(data)

    } catch (err) {
      console.error(err)
    }
  }

  const fetchClasses = async () => {
    try {
      const token = localStorage.getItem("token")

      const res = await fetch("http://127.0.0.1:8001/fetch_classes_for_director", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })

      if (!res.ok) throw new Error("Unauthorized or invalid token")

      const data = await res.json()
      setClassesList(data)
      console.log(data.data)

    } catch (err) {
      console.error("Error fetching classes", err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <>
        {role === "director" && <Directive_navbar />}
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 py-10 px-4">
          <div className="py-16 text-center">
            <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-700">Loading...</p>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      {role === "director" && <Directive_navbar />}

      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 py-10 px-4">
        <div className="container mx-auto">
          {role !== "director" ? (
            <div className="max-w-2xl mx-auto mt-16 text-center">
              <div className="bg-white rounded-xl shadow-sm border border-red-200 p-8">
                <p className="text-red-600 text-lg font-medium">You are not authorized to access this page.</p>
              </div>
            </div>
          ) : (
            <>
              {/* ============================
                  DEPARTMENTS SECTION 
              =============================*/}
              {departments.length > 0 && (
                <div className="max-w-6xl mx-auto mb-16">
                  <div className="max-w-4xl mx-auto text-center mb-8">
                    <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-800 via-blue-800 to-purple-800">Department</h1>
                    <p className="text-gray-600 mt-2">{departments[0].department_name}</p>
                  </div>

                  <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-sm border border-gray-100 p-8">
                    <div className="flex flex-col md:flex-row gap-6 items-start">
                      {departments[0].profile_picture && (
                        <div className="w-full md:w-48 h-48 flex-shrink-0">
                          <img
                            src={departments[0].profile_picture}
                            alt={departments[0].department_name}
                            className="w-full h-full object-cover rounded-lg"
                          />
                        </div>
                      )}
                      <div className="flex-1">
                        <h2 className="text-2xl font-bold text-gray-900 mb-3">{departments[0].department_name}</h2>
                        <p className="text-gray-600 leading-relaxed mb-4">{departments[0].description}</p>
                        <div className="text-sm text-gray-400">
                          <span>Created: {new Date(departments[0].created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ============================
                  CLASSES SECTION
              =============================*/}
              <div className="max-w-6xl mx-auto">
                <div className="max-w-4xl mx-auto text-center mb-8">
                  <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-800 via-blue-800 to-purple-800">Classes</h1>
                  <p className="text-gray-600 mt-2">Browse and manage your classes</p>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                  {classesList.length === 0 ? (
                    <p className="text-center text-gray-500 py-8">No classes found</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                      {classesList.map((cls) => (
                        <Link
                          key={cls.class_id}
                          href={`/department_directive/${cls.class_id}`}
                          className="group block overflow-hidden rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow duration-200 border border-gray-100"
                        >
                          <div className="relative w-full h-44 bg-gray-100">
                            <img
                              src={cls.profile_picture || '/default.png'}
                              alt={cls.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/15 to-transparent opacity-30"></div>
                          </div>
                          <div className="p-4">
                            <h3 className="text-lg font-semibold text-gray-900">{cls.name}</h3>
                            <p className="text-sm text-blue-600 mt-1">
                              Capacity: {cls.capacity}
                            </p>
                            <p className="text-sm text-gray-600 mt-2 line-clamp-3">{cls.description}</p>
                            <div className="mt-4 flex items-center justify-between text-xs">
                              <span className="text-gray-400">Click to view details</span>
                              <span className="text-blue-600 font-medium">View</span>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  )
}
