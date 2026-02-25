import { prisma } from "@/lib/prisma"
import { getServerSession } from "next-auth"
import { authOptions } from "../auth/[...nextauth]/route"

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)

  if (!session) {
    return new Response("Unauthorized", { status: 401 })
  }

  const body = await req.json()

  const issue = await prisma.issue.create({
    data: {
      title: body.title,
      description: body.description,
      location: body.location,
      userId: session.user.id,
    },
  })

  return Response.json(issue)
}

export async function GET() {
  const session = await getServerSession(authOptions)

  if (!session) {
    return new Response("Unauthorized", { status: 401 })
  }

  // 👇 ถ้าเป็น admin เห็นทั้งหมด
  if (session.user.role === "ADMIN") {
    const issues = await prisma.issue.findMany({
      include: { user: true },
    })
    return Response.json(issues)
  }

  // 👇 ถ้าเป็น user เห็นแค่ของตัวเอง
  const issues = await prisma.issue.findMany({
    where: { userId: session.user.id },
  })

  return Response.json(issues)
}