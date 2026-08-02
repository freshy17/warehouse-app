export const runtime = 'nodejs'

import { NextRequest, NextResponse } from "next/server"
import { prisma } from '@/lib/prisma'
import { verifyAuth } from "@/lib/auth"

//POST /api/stock-out - เบิกสินค้าออกจากคลัง (Staff และ Admin ทำได้)
export async function POST(req: NextRequest) {
    try {
        const auth = verifyAuth(req)

        const {productId, quantity, reason, note} = await req.json()

        if(!productId || !quantity || quantity <= 0) {
            return NextResponse.json(
                {error: 'กรุณาระบุสินค้า จำนวน และเหตุผลให้ครบถ้วน'},
                {status: 400}
            )
        }

        const product = await prisma.product.findUnique({where: {id: productId}})
        if(!product) {
            return NextResponse.json({error: 'ไม่พบสินค้านี้'}, {status: 404})
        }

        //จุดสำคัญที่สุด เช็คสต็อกไม่ให้ติดลบ ก่อนทำอะไรทั้งสิ้น
        if(quantity > product.currentStock) {
            return NextResponse.json(
                {
                    error: `จำนวนที่เบิกมากกว่าสต็อกสินค้าที่มี (คงเหลือ ${product.currentStock} ${product.unit})`,
                },
                {status: 400}
            )
        }

        const result = await prisma.$transaction(async (tx) => {
            const movement = await tx.stockMovement.create({
                data: {
                    productId,
                    userId: auth.userId,
                    type: 'OUT',
                    quantity,
                    reason,
                    note,
                },
            })

            const updatedProduct = await tx.product.update({
                where: {id: productId},
                data: {currentStock: {decrement: quantity}}
            })

            return {movement, updatedProduct}
        })

        return NextResponse.json({
            message: 'เบิกสินค้าสำเร็จ',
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
