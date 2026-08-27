import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"
import { IssueStatus } from "@prisma/client"
import { sendStatusEmail } from "@/lib/sendEmail"

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    // 🔐 ตรวจสอบการ login
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const email: string = session.user.email

    // 🔐 ตรวจสอบสิทธิ์ ADMIN
    const adminUser = await prisma.user.findUnique({
      where: { email },
    })

    if (!adminUser || adminUser.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    // 📦 รับค่าจาก frontend
    const { id, status, adminNote } = await req.json()

    if (!id || !status) {
      return NextResponse.json(
        { error: "Missing id or status" },
        { status: 400 }
      )
    }

    // 🔎 ตรวจสอบว่า status ถูกต้องตาม enum
    if (!Object.values(IssueStatus).includes(status)) {
      return NextResponse.json(
        { error: "Invalid status value" },
        { status: 400 }
      )
    }

    // 🔎 หา issue พร้อม user
    const issue = await prisma.issue.findUnique({
      where: { id },
      include: { user: true },
    })

    if (!issue) {
      return NextResponse.json({ error: "Issue not found" }, { status: 404 })
    }

    // 🔄 อัปเดตสถานะ + adminNote
    const updatedIssue = await prisma.issue.update({
      where: { id },
      data: {
        status: status as IssueStatus,
        adminNote:
          status === "IN_PROGRESS"
            ? adminNote || null
            : null, // ❗ ถ้าไม่ใช่กำลังดำเนินการ ลบข้อความออก
      },
      include: { user: true },
    })

    // 📧 ส่งอีเมลทุกครั้งที่กดอัปเดต
    if (updatedIssue.user?.email) {
      await sendStatusEmail(
        updatedIssue.user.email,
        updatedIssue.id,
        updatedIssue.status
        
      )
    }

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error("UPDATE STATUS ERROR:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}