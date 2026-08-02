export const runtime = 'nodejs'

import { NextRequest, NextResponse } from "next/server"
import { prisma } from '@/lib/prisma'
import { requireAdmin } from "@/lib/auth"

//PUT /api/categories/:id - แก้ไขหมวดหมู่ (Admin เท่านั้น)
export async function PUT(
    req: NextRequest,
    {params}: {params: Promise<{id: string}>}
) {
    try {
        requireAdmin(req)

        const {id} = await params
        const categoryId = parseInt(id)

        const { name, description } = await req.json()

        if(!name) {
            return NextResponse.json({error: 'กรุณากรอกชื่อหมวดหมู่'}, {status: 400})
        }

        const category = await prisma.category.update({
            where: {id: categoryId}, 
            data: {name, description}
        })

        return NextResponse.json({message: 'แก้ไขสำเร็จ', category})
    } catch (error: any) {
        console.error(error) 
        if(error.message === 'UNAUTHORIZED') {
            return NextResponse.json({error: 'กรุณาเข้าสู่ระบบ' }, {status: 401})
        }
        if(error.message === 'FORBIDDEN') {
            return NextResponse.json({error: 'ไม่มีสิทธิ์เข้าถึง (Admin เท่านั้น)' }, {status: 403})
        }
        return NextResponse.json({error: 'เกิดข้อผิดพลาด' }, {status: 500})
    }
}

//DELETE /api/categories/:id - ลบหมวดหมู่ (Admin เท่านั้น)
export async function DELETE(
    req: NextRequest,
    {params}: {params: Promise<{id: string}>}
) {
    try {
        requireAdmin(req)

        const {id} =  await params
        const categoryId = parseInt(id)

        //เช็คว่ามีสินค้าผูกกับหมวดหมู่นี้อยู่ไหม (ตามกฎที่ออกแบบไว้)
        const productsCount = await prisma.product.count({
            where: {categoryId, isActive: true}
        })

        if(productsCount > 0) {
            return NextResponse.json(
                {error: `ไม่สามารถลบได้ เนื่องจากมีสินค้า ${productsCount} รายการอยู่ในหมวดมู่นี้`},
                {status: 409}
            )
        }

        await prisma.category.delete({where: {id: categoryId}})

        return NextResponse.json({message: 'ลบหมวดหมู่นี้สำเร็จ'})
    } catch (error: any) {
      console.error(error) 
      if(error.message === 'UNAUTHORIZED') {
        return NextResponse.json({error: 'กรุณาเข้าสู่ระบบ'}, {status: 401})
      }
      if(error.message === 'FORBIDDEN') {
        return NextResponse.json({error: 'ไม่มีสิทธิ์เข้าถึง (Admin เท่านั้น)' }, {status: 403})
      }

      return NextResponse.json({error: 'เกิดข้อผิดพลาด'}, {status: 500})
    }
}