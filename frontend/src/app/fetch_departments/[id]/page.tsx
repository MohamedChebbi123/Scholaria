'use client'

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Adminstrativenavbar from "@/app/components/adminstrativenavbar"

interface Department {
  id: number
  department_name: string
  created_at: string
  description: string
  profile_picture?: string
}

export default function DepartmentPage() {
  const { id } = useParams()
  const [department, setDepartment] = useState<Department | null>(null)
  const [loading, setLoading] = useState(true)

  // Modal state
  const [showModal, setShowModal] = useState(false)
  const [className, setClassName] = useState("")
  const [capacity, setCapacity] = useState(0)
  const [classDescription, setClassDescription] = useState("")
  const [profilePicture, setProfilePicture] = useState<File | null>(null)
  const [addingClass, setAddingClass] = useState(false)

  // Fetch single department
  useEffect(() => {
    if (!id) return

    const token = localStorage.getItem("token")
    if (!token) return

    const fetchDepartment = async () => {
      try {
        const res = await fetch(`http://127.0.0.1:8000/fetch_single_department/${id}`, {
          method: "GET",
          headers: { "Authorization": `Bearer ${token}` },
        })

        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)
        const data = await res.json()
        setDepartment(data)
      } catch (err) {
        console.error("Error fetching department:", err)
        alert("Failed to load department.")
      } finally {
        setLoading(false)
      }
    }

    fetchDepartment()
  }, [id])

  // Handle adding a new class
  const handleAddClass = async () => {
    if (!className || !capacity || !profilePicture || !id) {
      alert("Please fill all required fields")
      return
    }

    const token = localStorage.getItem("token")
    if (!token) return

    // Convert department id to string safely
    const departmentIdStr = Number(id).toString()

    const formData = new FormData()
    formData.append("name", className)
    formData.append("capacity", capacity.toString())
    formData.append("description", classDescription)
    formData.append("department_id", departmentIdStr)
    formData.append("profile_picture", profilePicture)

    setAddingClass(true)

    try {
      const res = await fetch(`http://127.0.0.1:8000/add_class`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` },
        body: formData,
      })

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`)
      const data = await res.json()
      alert(data.msg)

      // Reset form
      setShowModal(false)
      setClassName("")
      setCapacity(0)
      setClassDescription("")
      setProfilePicture(null)
    } catch (err) {
      console.error("Error adding class:", err)
      alert("Failed to add class.")
    } finally {
      setAddingClass(false)
    }
  }

  return (
    <>
      <Adminstrativenavbar />
      <div className="p-6">
        {loading ? (
          <p>Loading...</p>
        ) : department ? (
          <div className="max-w-3xl mx-auto border rounded-lg shadow p-6">
            <img
              src={department.profile_picture || "/default.png"}
              alt={department.department_name}
              className="w-full h-64 object-cover rounded-md mb-4"
            />
            <h1 className="text-2xl font-bold mb-2">{department.department_name}</h1>
            <p className="text-gray-700 mb-4">{department.description}</p>
            <p className="text-sm text-gray-500">
              Created at: {new Date(department.created_at).toLocaleDateString()}
            </p>

            <button
              className="mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
              onClick={() => setShowModal(true)}
            >
              Add Class
            </button>
          </div>
        ) : (
          <p>Department not found.</p>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Add Class</h2>
            <input
              type="text"
              placeholder="Class Name"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              className="border p-2 w-full mb-2"
            />
            <input
              type="number"
              placeholder="Capacity"
              value={capacity}
              onChange={(e) => setCapacity(parseInt(e.target.value))}
              className="border p-2 w-full mb-2"
            />
            <textarea
              placeholder="Description"
              value={classDescription}
              onChange={(e) => setClassDescription(e.target.value)}
              className="border p-2 w-full mb-2"
            />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setProfilePicture(e.target.files?.[0] || null)}
              className="border p-2 w-full mb-4"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border rounded hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={handleAddClass}
                disabled={addingClass}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
              >
                {addingClass ? "Adding..." : "Add Class"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
