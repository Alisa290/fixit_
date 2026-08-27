import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    // ✅ ต้อง await params ก่อน (สำคัญมาก)
    const { id } = await context.params

    if (!id) {
      return NextResponse.json(
        { error: "Missing issue id" },
        { status: 400 }
      )
    }

    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    const userId = (session.user as any).id

    const issue = await prisma.issue.findUnique({
      where: { id },
    })

    if (!issue) {
      return NextResponse.json(
        { error: "Issue not found" },
        { status: 404 }
      )
    }

    if (issue.userId !== userId) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      )
    }

    await prisma.issue.delete({
      where: { id },
    })

    return NextResponse.json({
      message: "Deleted successfully",
    })

  } catch (error) {
    console.error("DELETE ERROR:", error)

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}