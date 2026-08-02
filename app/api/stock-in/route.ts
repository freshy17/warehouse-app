export const runtime = 'nodejs'

import { NextRequest, NextResponse } from "next/server"
import { prisma } from '@/lib/prisma'
import { verifyAuth } from "@/lib/auth"

//POST /api/stock-in - รับสินค้าเข้าหลัง (Staff และ Admin ทำได้) 
export async function POST(req: NextRequest) {
    try {
        const auth = verifyAuth(req)

        const {productId, quantity, note} = await req.json()

        if(!productId || !quantity || quantity <= 0) {
            return NextResponse.json(
                {error: 'กรุณาระบุสินค้าและจำนวนที่ถูกต้อง'},
                {status: 400}
            )
        }

        const product = await prisma.product.findUnique({where: {id: productId}})
        if(!product) {
            return NextResponse.json({error: 'ไม่พบสินค้า'}, {status: 404})
        }

        const result = await prisma.$transaction(async (tx) => {
            const movement = await tx.stockMovement.create({
                data: {
                    productId,
                    userId: auth.userId,
                    type: 'IN',
                    quantity,
                    note,
                }
            })

            const updatedProduct = await tx.product.update({
                where: {id: productId},
                data: {currentStock: {increment: quantity}}
            })

            return {movement, updatedProduct}
        })

        return NextResponse.json({
            message: 'รับสินค้าเข้าคลังสำเร็จ',
            currentStock: result.updatedProduct.currentStock,
        })
    } catch (error: any) {
        console.error(error)
        if(error.message === 'UNAUTHORIZED') {
            return NextResponse.json({error: 'กรุณาเข้าสู่ระบบ'}, {status: 401})
        }
        return NextResponse.json({error: 'เกิดข้อผิดพลาด'}, {status: 500})
    }
}