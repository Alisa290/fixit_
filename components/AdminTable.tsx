"use client"

import { useRouter } from "next/navigation"
import { IssueStatus } from "@prisma/client"

interface Issue {
  id: string
  category: string
  description: string
  status: IssueStatus
  user: {
    name: string | null
  }
}

export default function AdminTable({ issues }: { issues: Issue[] }) {
  const router = useRouter()

  // ✅ อัปเดตสถานะ
  const updateStatus = async (id: string, status: IssueStatus) => {
    await fetch("/api/admin/update-status", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    })

    router.refresh()
  }

  // ✅ สีของ badge
  const badgeColor = (status: IssueStatus) => {
    if (status === "PENDING") return "bg-red-100 text-red-600"
    if (status === "IN_PROGRESS") return "bg-blue-100 text-blue-600"
    return "bg-green-100 text-green-600"
  }

  // ✅ ข้อความภาษาไทยของสถานะ
  const statusText = (status: IssueStatus) => {
    if (status === "PENDING") return "รอดำเนินการ"
    if (status === "IN_PROGRESS") return "กำลังดำเนินการ"
    return "เสร็จสิ้น"
  }

  return (
    <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
      <table className="w-full text-sm text-left">
        <thead className="bg-gray-100 text-gray-600 uppercase text-xs">
          <tr>
            <th className="px-6 py-4">ผู้แจ้ง</th>
            <th className="px-6 py-4">ประเภท</th>
            <th className="px-6 py-4">รายละเอียด</th>
            <th className="px-6 py-4">สถานะ</th>
            <th className="px-6 py-4">เปลี่ยนสถานะ</th>
          </tr>
        </thead>

        <tbody>
          {issues.length === 0 && (
            <tr>
              <td colSpan={5} className="text-center py-8 text-gray-500">
                ยังไม่มีรายการแจ้งซ่อม
              </td>
            </tr>
          )}

          {issues.map((issue) => (
            <tr key={issue.id} className="border-t hover:bg-gray-50 transition">
              
              {/* ผู้แจ้ง */}
              <td className="px-6 py-4 font-semibold">
                {issue.user.name || "-"}
              </td>

              {/* ประเภท */}
              <td className="px-6 py-4">
                {issue.category}
              </td>

              {/* รายละเอียด */}
              <td className="px-6 py-4">
                {issue.description}
              </td>

              {/* สถานะ */}
              <td className="px-6 py-4">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${badgeColor(
                    issue.status
                  )}`}
                >
                  {statusText(issue.status)}
                </span>
              </td>

              {/* เปลี่ยนสถานะ */}
              <td className="px-6 py-4">
                <select
                  value={issue.status}
                  onChange={(e) =>
                    updateStatus(issue.id, e.target.value as IssueStatus)
                  }
                  className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400"
                >
                  <option value="PENDING">รอดำเนินการ</option>
                  <option value="IN_PROGRESS">กำลังดำเนินการ</option>
                  <option value="DONE">เสร็จสิ้น</option>
                </select>
              </td>

            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}