export const runtime = 'nodejs'

import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth"

//GET /api/products - ดึงรายการสินค้า (ทุกคนที่ login แล้วเข้าถึงได้)
export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url)
        const page = parseInt(searchParams.get('page') || '1')
        const limit = parseInt(searchParams.get('limit') || '10')
        const search = searchParams.get('search') || ''
        const categoryId = searchParams.get('categoryId')

        const skip = (page - 1) * limit

        const where: any = {
            isActive: true,
            OR: search
             ? [
                {name: {contains: search, mode: 'insensitive'}},
                {sku: {contains: search, mode: 'insensitive'}},
               ]
            : undefined,
            categoryId: categoryId ? parseInt(categoryId) : undefined,
        }

        const [products, total] = await Promise.all([
            prisma.product.findMany({
                where,
                skip,
                take: limit,
                orderBy: {name: 'asc'},
                include: {category: true}
            }),
            prisma.product.count({where}),
        ])

        return NextResponse.json({
            data: products,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        })
    } catch(error) {
        console.error(error)
        return NextResponse.json({error: 'เกิดข้อผิดพลาด'}, {status: 500})
    }
}

//POST /api/products - เพิ่มสินค้าใหม่ (Admin เท่านั้น)
export async function POST(req: NextRequest) {
    try {
        requireAdmin(req)

        //ดึงข้อมูลทั้งหมดที่ frontend ส่งมาในรูปแบบJSON ออกมาเป็นตัวแปรแยกๆ
        const { sku, name, categoryId, unitPrice, unit, currentStock, reorderPoint, description, imageUrl } = 
            await req.json()

        if(!sku || !name || !categoryId || !unit) {
            return NextResponse.json({error: 'กรุณากรอกข้อมูลให้ครบ'}, { status: 400})
        }

        const existingSku = await prisma.product.findUnique({where: {sku}}) 
        if(existingSku) {
            return NextResponse.json({error: 'SKU นี้ถูกใช้งานแล้ว'}, {status: 409})
        }

        //ใช้ transaction เพื่อสร้างสินค้า + initial stock movement พร้อมกัน
        const product = await prisma.$transaction(async (tx) => {
            const newProduct = await tx.product.create({
                data: {
                    sku,
                    name,
                    categoryId,
                    unitPrice,
                    unit,
                    currentStock: currentStock || 0,
                    reorderPoint: reorderPoint || 0,
                    description,
                    imageUrl,
                },
            })

            if(currentStock && currentStock > 0) {
                const auth = requireAdmin(req)
                await tx.stockMovement.create({
                    data: {
                        productId: newProduct.id,
                        userId: auth.userId,
                        type:  'IN',
                        quantity: currentStock,
                        reason: 'initial stock'
                    },
                })
            }

            return newProduct
        })
        return NextResponse.json({message: 'เพิ่มสินค้าสำเร็จ', product}, {status: 201})
    }catch (error: any) {
     console.error(error) 
     if(error.message === 'UNAUTHORIZED') {
        return NextResponse.json({error: 'กรุณาเข้าสู่ระบบ'}, {status: 401})
     } 
     if (error.message === 'FORBIDDEN') {
        return NextResponse.json({error: 'ไม่มีสิทธิ์เข้าถึง (Admin เท่านั้น)'}, {status: 403})
     }
     return NextResponse.json({error: 'เกิดข้อผิดพลาด'}, {status: 500})
    }
}