"use client"

import { useRouter } from "next/navigation"
import { IssueStatus } from "@prisma/client"
import { useState } from "react"

interface Issue {
  id: string
  category: string
  description: string
  status: IssueStatus
  image: string | null
  adminNote?: string | null
  user: {
    name: string | null
    room: string | null
    phone: string | null
  }
}

export default function AdminTable({ issues }: { issues: Issue[] }) {
  const router = useRouter()
  const [selectedImage, setSelectedImage] = useState<string | null>(null)

  const [notes, setNotes] = useState<{ [key: string]: string }>({})
  const [selectedStatus, setSelectedStatus] = useState<{
    [key: string]: IssueStatus
  }>({})

  const updateStatus = async (issue: Issue) => {
    const status = selectedStatus[issue.id] ?? issue.status

    await fetch("/api/admin/update-status", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: issue.id,
        status,
        adminNote:
          status === "IN_PROGRESS"
            ? notes[issue.id] ?? issue.adminNote ?? ""
            : null,
      }),
    })

    router.refresh()
  }

  const badgeColor = (status: IssueStatus) => {
    if (status === "PENDING") return "bg-red-100 text-red-600"
    if (status === "IN_PROGRESS") return "bg-blue-100 text-blue-600"
    return "bg-green-100 text-green-600"
  }

  const statusText = (status: IssueStatus) => {
    if (status === "PENDING") return "รอดำเนินการ"
    if (status === "IN_PROGRESS") return "กำลังดำเนินการ"
    return "เสร็จสิ้น"
  }

  return (
    <>
      <div className="bg-white rounded-3xl shadow-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
            <tr>
              <th className="px-6 py-4">ผู้แจ้ง</th>
              <th className="px-6 py-4">เลขห้อง</th>
              <th className="px-6 py-4">เบอร์โทร</th>
              <th className="px-6 py-4">ประเภท</th>
              <th className="px-6 py-4">รายละเอียด</th>
              <th className="px-6 py-4">รูปภาพ</th>
              <th className="px-6 py-4">สถานะ</th>
              <th className="px-6 py-4">รายละเอียดจากแอดมิน</th>
              <th className="px-6 py-4">จัดการ</th>
            </tr>
          </thead>

          <tbody>
            {issues.map((issue) => {
              const currentStatus =
                selectedStatus[issue.id] ?? issue.status

              return (
                <tr
                  key={issue.id}
                  className="border-t hover:bg-gray-50 transition"
                >
                  <td className="px-6 py-4 font-semibold">
                    {issue.user.name || "-"}
                  </td>
                  <td className="px-6 py-4">
                    {issue.user.room || "-"}
                  </td>
                  <td className="px-6 py-4">
                    {issue.user.phone || "-"}
                  </td>
                  <td className="px-6 py-4">
                    {issue.category}
                  </td>
                  <td className="px-6 py-4">
                    {issue.description}
                  </td>

                  <td className="px-6 py-4">
                    {issue.image ? (
                      <img
                        src={issue.image}
                        alt="issue"
                        onClick={() => setSelectedImage(issue.image)}
                        className="w-24 h-24 object-cover rounded-xl border cursor-pointer"
                      />
                    ) : (
                      <span className="text-gray-400">ไม่มีรูป</span>
                    )}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${badgeColor(
                        issue.status
                      )}`}
                    >
                      {statusText(issue.status)}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-xs text-gray-600 max-w-xs">
                    {issue.adminNote || "-"}
                  </td>

                  <td className="px-6 py-4 space-y-2">

                    {/* ✅ แสดง textarea ทันทีถ้าเลือก IN_PROGRESS */}
                    {currentStatus === "IN_PROGRESS" && (
                      <textarea
                        placeholder="เพิ่มรายละเอียด..."
                        className="w-48 p-2 border rounded-lg text-xs"
                        value={notes[issue.id] ?? issue.adminNote ?? ""}
                        onChange={(e) =>
                          setNotes({
                            ...notes,
                            [issue.id]: e.target.value,
                          })
                        }
                      />
                    )}

                    <select
                      value={currentStatus}
                      onChange={(e) =>
                        setSelectedStatus({
                          ...selectedStatus,
                          [issue.id]: e.target.value as IssueStatus,
                        })
                      }
                      className="border rounded-lg px-3 py-2 text-xs"
                    >
                      <option value="PENDING">รอดำเนินการ</option>
                      <option value="IN_PROGRESS">กำลังดำเนินการ</option>
                      <option value="DONE">เสร็จสิ้น</option>
                    </select>

                    <button
                      onClick={() => updateStatus(issue)}
                      className="bg-blue-500 hover:bg-blue-600 text-white text-xs px-4 py-2 rounded-lg"
                    >
                      อัปเดตสถานะ
                    </button>

                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-4xl w-full p-4">
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-2 right-2 text-white text-2xl font-bold"
            >
              ✕
            </button>
            <img
              src={selectedImage}
              alt="preview"
              className="w-full max-h-[80vh] object-contain rounded-2xl"
            />
          </div>
        </div>
      )}
    </>
  )
}