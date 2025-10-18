'use client'

import { useEffect, useState } from "react"
import Link from "next/link"
import Adminstrativenavbar from "../components/adminstrativenavbar"

// ✅ Define the shape of your department data
interface Department {
  id: number
  department_name: string
  created_at: string
  description: string
  profile_picture?: string
}

export default function FetchDepartments() {
  const [role, setRole] = useState<string>("")
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState<boolean>(true)

  // 🔹 Load user role
  useEffect(() => {
    const userrole = localStorage.getItem("role")
    if (!userrole) {
      alert("You don't have a role.")
    } else {
      setRole(userrole)
    }
  }, [])

  // 🔹 Fetch departments
  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) return

    const fetchDepartments = async () => {
      try {
        const res = await fetch("http://127.0.0.1:8000/fetch_all_departments", {
          method: "GET",
          headers: {
            "Authorization": `Bearer ${token}`,
          },
        })

        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`)
        }

        const data: Department[] = await res.json()
        setDepartments(data)
      } catch (err) {
        console.error("Error fetching departments:", err)
        alert("Failed to load departments.")
      } finally {
        setLoading(false)
      }
    }

    fetchDepartments()
  }, []) // runs once when component mounts

  return (
    <>
      <Adminstrativenavbar />

      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 py-10 px-4">
        <div className="container mx-auto">
          <div className="max-w-4xl mx-auto text-center mb-8">
            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-800 via-blue-800 to-purple-800">Departments</h1>
            <p className="text-gray-600 mt-2">Browse departments and view their details</p>
          </div>

          <div className="relative max-w-6xl mx-auto">
            <div className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 p-6">
              {loading ? (
                <div className="py-16 text-center">
                  <div className="animate-spin w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                  <p className="text-gray-700">Loading departments...</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {departments.map((dept) => (
                    <Link href={`/fetch_departments/${dept.id}`} key={dept.id}>
                      <div className="group block overflow-hidden rounded-2xl bg-white shadow-md hover:shadow-xl transition-shadow duration-300 border border-gray-100">
                        <div className="relative w-full h-44 bg-gray-100">
                          <img
                            src={dept.profile_picture || '/default.png'}
                            alt={dept.department_name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-60"></div>
                        </div>
                        <div className="p-4">
                          <h2 className="text-lg font-semibold text-gray-900">{dept.department_name}</h2>
                          <p className="text-sm text-gray-600 mt-2 line-clamp-3">{dept.description}</p>
                          <div className="mt-4 flex items-center justify-between text-xs text-gray-400">
                            <span>Created: {new Date(dept.created_at).toLocaleDateString()}</span>
                            <span className="text-blue-600 font-medium">View</span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
