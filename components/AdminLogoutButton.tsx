"use client"

import { signOut } from "next-auth/react"

export default function AdminLogoutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/" })}
      className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-5 py-2 rounded-2xl shadow transition"
    >
      🔓 ออกจากระบบ
    </button>
  )
}