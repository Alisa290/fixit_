"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

export default function RepairPage() {
  const router = useRouter()
  const [category, setCategory] = useState("")
  const [description, setDescription] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const res = await fetch("/api/repair", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ category, description }),
    })

    if (res.ok) {
      router.push("/home")
    } else {
      alert("เกิดข้อผิดพลาด")
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-100 to-gray-100 p-6">
      <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-lg">
        <h1 className="text-2xl font-bold mb-6 text-center">
          🔧 แจ้งซ่อม
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">

          <div>
            <label className="block text-sm text-gray-600 mb-2">
              ประเภทงาน
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
              className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <option value="">-- เลือกประเภทงาน --</option>
              <option value="งานประปา/สุขาภิบาล">งานประปา/สุขาภิบาล</option>
              <option value="งานไฟฟ้า">งานไฟฟ้า</option>
              <option value="งานอาคารสถานที่">งานอาคารสถานที่</option>
              <option value="อื่น ๆ">อื่น ๆ</option>
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-2">
              รายละเอียด
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={4}
              className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold transition"
          >
            {loading ? "กำลังส่ง..." : "ส่งคำขอแจ้งซ่อม"}
          </button>

        </form>
      </div>
    </div>
  )
}