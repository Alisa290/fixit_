import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import AdminTable from "@/components/AdminTable"
import AdminLogoutButton from "@/components/AdminLogoutButton"

export default async function AdminPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.email) {
    redirect("/")
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  })

  // 🔐 ป้องกันผู้ใช้ทั่วไปเข้า
  if (!user || user.role !== "ADMIN") {
    redirect("/")
  }

  const issues = await prisma.issue.findMany({
    include: { user: true },
    orderBy: { createdAt: "desc" },
  })

  // 📊 สรุปจำนวนงาน
  const pendingCount = issues.filter(i => i.status === "PENDING").length
  const progressCount = issues.filter(i => i.status === "IN_PROGRESS").length
  const doneCount = issues.filter(i => i.status === "DONE").length

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 via-white to-blue-50 p-8">
      <div className="max-w-7xl mx-auto">

        {/* Header + Logout */}
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800">
              🛠️ Admin Dashboard
            </h1>
            <p className="text-gray-500 mt-2">
              จัดการรายการแจ้งซ่อมทั้งหมดในระบบ
            </p>
          </div>

          <AdminLogoutButton />
        </div>

        {/* Summary Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-10">

          <div className="bg-white p-6 rounded-3xl shadow-lg border">
            <p className="text-sm text-gray-500">รอดำเนินการ</p>
            <p className="text-3xl font-bold text-red-600 mt-2">
              {pendingCount}
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-lg border">
            <p className="text-sm text-gray-500">กำลังดำเนินการ</p>
            <p className="text-3xl font-bold text-blue-600 mt-2">
              {progressCount}
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-lg border">
            <p className="text-sm text-gray-500">เสร็จสิ้น</p>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {doneCount}
            </p>
          </div>

        </div>

        {/* Table */}
        <AdminTable issues={issues} />

      </div>
    </div>
  )
}