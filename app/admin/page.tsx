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

  const email: string = session.user.email

  const user = await prisma.user.findUnique({
    where: { email },
  })

  if (!user || user.role !== "ADMIN") {
    redirect("/")
  }

  const issues = await prisma.issue.findMany({
    include: { user: true },
    orderBy: { createdAt: "desc" },
  })

  const pendingCount = issues.filter(
    (i) => i.status === "PENDING"
  ).length

  const progressCount = issues.filter(
    (i) => i.status === "IN_PROGRESS"
  ).length

  const doneCount = issues.filter(
    (i) => i.status === "DONE"
  ).length

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      
      <div className="max-w-7xl mx-auto px-6 py-12">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-12 gap-6">

          <div>
            <h1 className="text-4xl font-extrabold text-gray-800 tracking-tight">
              🛠️ Admin Dashboard
            </h1>
            <p className="text-gray-500 mt-3 text-lg">
              จัดการรายการแจ้งซ่อมทั้งหมดในระบบ
            </p>
          </div>

          <AdminLogoutButton />

        </div>

        {/* Summary Cards */}
        <div className="grid md:grid-cols-3 gap-8 mb-14">

          <div className="bg-white rounded-3xl p-8 shadow-md hover:shadow-xl transition duration-300 border border-gray-100">
            <p className="text-gray-500 text-sm font-medium">
              รอดำเนินการ
            </p>
            <p className="text-4xl font-bold text-red-500 mt-4">
              {pendingCount}
            </p>
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-md hover:shadow-xl transition duration-300 border border-gray-100">
            <p className="text-gray-500 text-sm font-medium">
              กำลังดำเนินการ
            </p>
            <p className="text-4xl font-bold text-blue-500 mt-4">
              {progressCount}
            </p>
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-md hover:shadow-xl transition duration-300 border border-gray-100">
            <p className="text-gray-500 text-sm font-medium">
              เสร็จสิ้น
            </p>
            <p className="text-4xl font-bold text-green-500 mt-4">
              {doneCount}
            </p>
          </div>

        </div>

        {/* Table Section */}
        <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-6">
          
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-700">
              📋 รายการแจ้งซ่อมทั้งหมด
            </h2>
          </div>

          {/* ✅ เพิ่ม prop นี้เข้าไปโดยไม่กระทบของเดิม */}
          <AdminTable issues={issues} />

        </div>

      </div>
    </div>
  )
}