import nodemailer from "nodemailer"

export async function sendStatusEmail(
  to: string,
  issueId: string,
  status: string,
  adminNote?: string 
) {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  })

  await transporter.sendMail({
    from: `"Repair System" <${process.env.EMAIL_USER}>`,
    to,
    subject: `อัปเดตสถานะงานแจ้งซ่อม #${issueId}`,
    html: `
      <h2>สถานะงานของคุณถูกอัปเดต</h2>
      <p>หมายเลขงาน: <b>${issueId}</b></p>
      <p>สถานะใหม่: <b>${status}</b></p>

      ${
        adminNote
          ? `
            <br/>
            <p><b>รายละเอียดเพิ่มเติมจากผู้ดูแล:</b></p>
            <p style="background:#f3f4f6;padding:10px;border-radius:8px;">
              ${adminNote}
            </p>
          `
          : ""
      }

      <br/>
      <p>ขอบคุณที่ใช้บริการ</p>
    `,
  })
}