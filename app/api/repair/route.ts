import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "../auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"
import { writeFile } from "fs/promises"
import path from "path"

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    })

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // ✅ รับข้อมูลแบบ FormData
    const formData = await req.formData()

    const category = formData.get("category") as string
    const description = formData.get("description") as string
    const imageFile = formData.get("image") as File | null

    if (!category || !description) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      )
    }

    let imagePath: string | null = null

    // ✅ ถ้ามีรูปภาพ
    if (imageFile && imageFile.size > 0) {
      const bytes = await imageFile.arrayBuffer()
      const buffer = Buffer.from(bytes)

      const fileName = `${Date.now()}-${imageFile.name}`

      const uploadDir = path.join(process.cwd(), "public/uploads")
      const filePath = path.join(uploadDir, fileName)

      await writeFile(filePath, buffer)

      imagePath = `/uploads/${fileName}`
    }

    // ✅ บันทึกลง database
    await prisma.issue.create({
      data: {
        category,
        description,
        image: imagePath,
        userId: user.id,
      },
    })

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error("Repair API Error:", error)
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    )
  }
}