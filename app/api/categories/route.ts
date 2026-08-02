export const runtime = 'nodejs'

import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from '@/lib/auth'

//GET /api/categories - ดึงหมวดหมู่ทั้งหมด
export async function GET() {
    try {
        const categories = await prisma.category.findMany({
            orderBy: { name: 'asc' },
        })
        return NextResponse.json({data: categories})
    }  catch (error) {
        console.error(error)
        return NextResponse.json({error: 'เกิดข้อผิดพลาด'}, {status: 500})
    }
}

//POST /api/categories - สร้างหมวดหมู่ใหม่ (Admin เท่านั้น)
export async function POST(req: NextRequest) {
    try {
        requireAdmin(req)

        const { name, description } = await req.json()

        if(!name) {
            return NextResponse.json({error: 'กรุณากรอกชื่อหมวดหมู่'}, {status: 400})
        }

        const category = await prisma.category.create({
            data: {name, description},
        })

        return NextResponse.json(
            {message: 'สร้างหมวดหมู่สำเร็จ', category},
            {status: 201}
        )
    } catch (error: any) {
      console.error(error)
      if(error.message === 'UNAUTHORIZED') {
        return NextResponse.json({error: 'กรุณาเข้าสู่ระบบ'}, {status: 401})
      }
      if(error.message === 'FORBIDDEN') {
        return NextResponse.json({error: 'ไม่มีสิทธิ์เข้าถึง (Admin เท่านั้น)'}, {status: 403})
      }
      return NextResponse.json({error: 'เกิดข้อผิดพลาด'}, {status: 500})
    }
}