"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import LogoutButton from "@/components/LogoutButton"
import { IssueStatus } from "@prisma/client"

interface Issue {
  id: string
  category: string
  description: string
  image?: string | null
  status: IssueStatus
  createdAt: string
  adminNote?: string | null
}

export default function HomePage() {

  const [mounted, setMounted] = useState(false) // ✅ กัน hydration
  const [category, setCategory] = useState("")
  const [description, setDescription] = useState("")
  const [image, setImage] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [issues, setIssues] = useState<Issue[]>([])

  useEffect(() => {
    setMounted(true)
    fetchIssues()
  }, [])

  const fetchIssues = async () => {
    const res = await fetch("/api/my-issues")
    const data = await res.json()
    setIssues(data)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData()
    formData.append("category", category)
    formData.append("description", description)

    if (image) {
      formData.append("image", image)
    }

    const res = await fetch("/api/repair", {
      method: "POST",
      body: formData,
    })

    if (res.ok) {
      setCategory("")
      setDescription("")
      setImage(null)
      setPreview(null)
      fetchIssues()
    } else {
      alert("เกิดข้อผิดพลาด")
    }

    setLoading(false)
  }

  const handleCancel = async (id: string) => {
    const confirmCancel = confirm("คุณต้องการยกเลิกคำขอนี้หรือไม่?")
    if (!confirmCancel) return

    const res = await fetch(`/api/repair/cancel/${id}`, {
      method: "DELETE",
    })

    if (res.ok) {
      alert("ยกเลิกสำเร็จ")
      fetchIssues()
    } else {
      alert("ไม่สามารถยกเลิกได้")
    }
  }

  // ✅ รอ mount ก่อน render
  if (!mounted) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-gray-100">

      {/* Header */}
      <div className="bg-blue-700 text-white shadow-md">
        <div className="max-w-6xl mx-auto flex justify-between items-center px-6 py-4">
          <h1 className="text-xl md:text-2xl font-bold">ระบบแจ้งซ่อม</h1>
          <div className="flex items-center gap-6">
            <Link href="/profile" className="text-2xl hover:scale-110 transition">
              👤
            </Link>
            <LogoutButton />
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto mt-10 px-6">

        {/* ฟอร์ม */}
        <div className="bg-white p-8 rounded-3xl shadow-xl mb-16">
          <h2 className="text-2xl font-bold mb-6 text-center">🔧 แจ้งซ่อม</h2>

          <form onSubmit={handleSubmit} className="space-y-6">

            <div>
              <label className="block text-sm text-gray-600 mb-2">ประเภทงาน</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                className="w-full border rounded-xl px-4 py-3"
              >
                <option value="">-- เลือกประเภทงาน --</option>
                <option value="งานประปา/สุขาภิบาล">งานประปา/สุขาภิบาล</option>
                <option value="งานไฟฟ้า">งานไฟฟ้า</option>
                <option value="งานอาคารสถานที่">งานอาคารสถานที่</option>
                <option value="อื่น ๆ">อื่น ๆ</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-2">รายละเอียด</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                rows={4}
                className="w-full border rounded-xl px-4 py-3"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-2">แนบรูปภาพ</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null
                  setImage(file)
                  setPreview(file ? URL.createObjectURL(file) : null)
                }}
              />

              {preview && (
                <img
                  src={preview}
                  alt="preview"
                  className="mt-4 w-32 h-32 object-cover rounded-xl border"
                />
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl"
            >
              {loading ? "กำลังส่ง..." : "ส่งคำขอแจ้งซ่อม"}
            </button>

          </form>
        </div>

        {/* ตาราง */}
        <div>
          <h2 className="text-2xl font-semibold mb-6 text-gray-800">
            📋 รายการแจ้งซ่อมของฉัน
          </h2>

          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
                <tr>
                  <th className="px-6 py-3">วันที่แจ้ง</th>
                  <th className="px-6 py-3">ประเภทงาน</th>
                  <th className="px-6 py-3">รายละเอียด</th>
                  <th className="px-6 py-3">รูปภาพ</th>
                  <th className="px-6 py-3">สถานะ</th>
                  <th className="px-6 py-3">ข้อความจากแอดมิน</th>
                  <th className="px-6 py-3">ยกเลิก</th>
                </tr>
              </thead>

              <tbody>
                {issues.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-gray-500">
                      ยังไม่มีรายการแจ้งซ่อม
                    </td>
                  </tr>
                ) : (
                  issues.map((issue) => (
                    <tr key={issue.id} className="border-t">
                      <td className="px-6 py-4">
                        {new Date(issue.createdAt).toLocaleDateString("th-TH")}
                      </td>
                      <td className="px-6 py-4">{issue.category}</td>
                      <td className="px-6 py-4">{issue.description}</td>
                      <td className="px-6 py-4">
                        {issue.image ? (
                          <img
                            src={issue.image}
                            alt="issue"
                            className="w-20 h-20 object-cover rounded-lg"
                          />
                        ) : "-"}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold
      ${issue.status === IssueStatus.PENDING
                              ? "bg-yellow-100 text-yellow-700"
                              : issue.status === IssueStatus.IN_PROGRESS
                                ? "bg-blue-100 text-blue-700"
                                : issue.status === IssueStatus.DONE
                                  ? "bg-green-100 text-green-700"
                                  : issue.status === IssueStatus.CANCELLED
                                    ? "bg-red-100 text-red-700"
                                    : ""
                            }
    `}
                        >
                          {
                            issue.status === IssueStatus.PENDING
                              ? "รอดำเนินการ"
                              : issue.status === IssueStatus.IN_PROGRESS
                                ? "กำลังดำเนินการ"
                                : issue.status === IssueStatus.DONE
                                  ? "เสร็จสิ้น"
                                  : issue.status === IssueStatus.CANCELLED
                                    ? "ยกเลิก"
                                    : issue.status
                          }
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {issue.adminNote ? (
                          <div className="bg-blue-50 text-blue-700 px-3 py-2 rounded-lg text-xs">
                            {issue.adminNote}
                          </div>
                        ) : "-"}
                      </td>
                      <td className="px-6 py-4">
                        {issue.status === IssueStatus.PENDING ? (
                          <button
                            onClick={() => handleCancel(issue.id)}
                            className="bg-red-500 text-white px-3 py-1 rounded-lg text-xs"
                          >
                            ยกเลิก
                          </button>
                        ) : "-"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>

            </table>
          </div>
        </div>

      </div>
    </div>
  )
}