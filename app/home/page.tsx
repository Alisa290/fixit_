import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import Link from "next/link"
import LogoutButton from "@/components/LogoutButton"
import { IssueStatus } from "@prisma/client"

export default async function HomePage() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.email) {
    redirect("/")
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  })

  if (!user) {
    redirect("/home")
  }
  if (user.role === "ADMIN") {
  redirect("/admin")
}

  // ✅ ดึงรายการแจ้งซ่อมของผู้ใช้
  const issues = await prisma.issue.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  })

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-gray-100">

      {/* Top Bar */}
      <div className="bg-blue-700 text-white shadow-md">
        <div className="max-w-6xl mx-auto flex justify-between items-center px-6 py-4">
          <h1 className="text-xl md:text-2xl font-bold">
            ระบบแจ้งซ่อม
          </h1>
          <LogoutButton />
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto mt-10 px-6">

        {/* User Info Card */}
        <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
          <h2 className="text-2xl font-semibold text-gray-800 mb-8 flex items-center gap-2">
            👤 ข้อมูลผู้ใช้งาน
          </h2>

          <div className="grid md:grid-cols-2 gap-8 text-gray-700">

            <div>
              <p className="text-sm text-gray-500">ชื่อ-นามสกุล</p>
              <p className="text-lg font-semibold">
                {user.name || "-"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">อีเมล</p>
              <p className="text-lg font-semibold">
                {user.email}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">เลขห้อง</p>
              <p className="text-lg font-semibold">
                {user.room || "-"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">เบอร์โทรศัพท์</p>
              <p className="text-lg font-semibold">
                {user.phone || "-"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">สิทธิ์การใช้งาน</p>
              <p className="text-lg font-semibold capitalize">
                {user.role}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">วันที่สมัครสมาชิก</p>
              <p className="text-lg font-semibold">
                {new Date(user.createdAt).toLocaleDateString("th-TH")}
              </p>
            </div>

          </div>
        </div>

        {/* Repair Button */}
        <div className="mt-10 text-center">
          <Link
            href="/repair"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-10 py-4 rounded-2xl text-lg font-semibold shadow-lg transition transform hover:scale-105"
          >
            🔧 แจ้งซ่อม
          </Link>
        </div>

        {/* Issue List */}
        <div className="mt-16">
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
                  <th className="px-6 py-3">สถานะ</th>
                </tr>
              </thead>
              <tbody>
                {issues.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-8 text-gray-500">
                      ยังไม่มีรายการแจ้งซ่อม
                    </td>
                  </tr>
                ) : (
                  issues.map((issue) => (
                    <tr key={issue.id} className="border-t hover:bg-gray-50">
                      <td className="px-6 py-4">
                        {new Date(issue.createdAt).toLocaleDateString("th-TH")}
                      </td>
                      <td className="px-6 py-4">
                        {issue.category}
                      </td>
                      <td className="px-6 py-4">
                        {issue.description}
                      </td>
                      <td className="px-6 py-4">
                        {issue.status === IssueStatus.PENDING && (
                          <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-xs">
                            รอดำเนินการ
                          </span>
                        )}

                        {issue.status === IssueStatus.IN_PROGRESS && (
                          <span className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-xs">
                            กำลังดำเนินการ
                          </span>
                        )}

                        {issue.status === IssueStatus.DONE && (
                          <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-xs">
                            เสร็จแล้ว
                          </span>
                        )}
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