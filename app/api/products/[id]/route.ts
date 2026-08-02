export const runtime = 'nodejs'

import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth"


//GET /api/products/:id - ดึงข้อมูลสินค้าชิ้นเดียว (ใช้ตอนเปิดหน้า Edit)
export async function GET(
    req: NextRequest,
    {params}: {params: Promise<{id: string}>}
) {
    try {
        const {id} = await params
        const productId = parseInt(id)

        const product = await prisma.product.findUnique({
            where: {id: productId},
            include: {category: true}
        })

        if(!product) {
            return NextResponse.json({error: 'ไม่พบสินค้านี้'}, {status: 404 })
        }
        return NextResponse.json({data: product})
    } catch (error) {
        console.error(error)    
        return NextResponse.json({error: 'เกิดข้อผิดพลาด'}, {status: 500})
    }
}

//PUT /api/product/:id - แก้ไขข้อมูลสินค้า (Admin เท่านั้น)
export async function PUT(
    req: NextRequest,
    {params}: {params: Promise<{id: string}>}
) {
    try {
        requireAdmin(req)

        const {id} = await params
        const productId = parseInt(id)

        const {name, categoryId, unitPrice, unit, reorderPoint, description, imageUrl} = await req.json()

        if(!name || !categoryId || !unitPrice || !unit) {
            return NextResponse.json({error: 'กรุณากรอกข้อมูลให้ครบ'}, {status: 400})
        }

        const product = await prisma.product.update({
            where: {id: productId},
            data: {
                name, 
                categoryId,
                unitPrice,
                unit,
                reorderPoint: reorderPoint || 0,
                description,
                imageUrl,
            }
        })

        return NextResponse.json({message: 'แก้ไขสินค้าสำเร็จ', product})

    } catch (error: any) {
        console.error(error)
        if(error.message === 'UNAUTHORIZATION') {
            return NextResponse.json({error: 'กรุณาเข้าสู่ระบบ'}, {status: 401})
        }
        if(error.message === 'FORBIDDEN') {
            return NextResponse.json({error: 'ไม่มีสิทธิ์เข้าถึง (Admin เท่านั้น)'}, {status: 403})
        }
        return NextResponse.json({error: 'เกิดข้อผิดพลาด'}, {status: 500})
    }
}