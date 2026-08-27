import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import { User, Mail, Phone, Home } from "lucide-react"

export default async function ProfilePage() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.email) {
    redirect("/home")
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  })

  if (!user) {
    redirect("/home")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 flex items-center justify-center p-6">
      <div className="bg-white/80 backdrop-blur-lg p-10 rounded-3xl shadow-2xl w-full max-w-md border border-white/40 transition-all duration-300 hover:scale-[1.02]">

        {/* Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="bg-gradient-to-r from-indigo-500 to-purple-500 p-4 rounded-full shadow-lg mb-4">
            <User className="text-white" size={32} />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">
            ข้อมูลผู้ใช้งาน
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            โปรไฟล์บัญชีของคุณ
          </p>
        </div>

        {/* Info Section */}
        <div className="space-y-5 text-sm">

          <InfoRow
            icon={<User size={18} />}
            label="ชื่อ"
            value={user.name || "-"}
          />

          <InfoRow
            icon={<Mail size={18} />}
            label="อีเมล"
            value={user.email}
          />

          <InfoRow
            icon={<Home size={18} />}
            label="เลขห้อง"
            value={user.room || "-"}
          />

          <InfoRow
            icon={<Phone size={18} />}
            label="เบอร์โทร"
            value={user.phone || "-"}
          />

        </div>
      </div>
    </div>
  )
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-4 p-4 rounded-xl bg-gray-50 hover:bg-indigo-50 transition-colors duration-200 shadow-sm">
      <div className="text-indigo-600">{icon}</div>
      <div className="flex-1">
        <p className="text-gray-500 text-xs">{label}</p>
        <p className="font-semibold text-gray-800">{value}</p>
      </div>
    </div>
  )
}