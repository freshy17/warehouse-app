export const runtime = 'nodejs'

import { NextRequest, NextResponse } from "next/server"
import {prisma} from '@/lib/prisma'
import { verifyAuth } from "@/lib/auth"

export async function GET(req: NextRequest) {
    try {
        verifyAuth(req)

        //1.จำนวนสินค้าทั้งหมด
        const totalProducts = await prisma.product.count({
            where: {isActive: true},
        })

        //2.มูลค่าสต็อกรวม (ราคา x จำนวน ของทุกสินค้า)
        const products = await prisma.product.findMany({
            where: {isActive: true},
            select: {currentStock: true, unitPrice: true}
        })
        const totalStockValue = products.reduce(
            (sum, p) => sum + p.currentStock * Number(p.unitPrice),
            0
        )

        //3.ส้นค้าใกล้หมด/หมดแล้ว
        const allProducts = await prisma.product.findMany({
            where: {isActive: true},
            orderBy: {currentStock: 'asc'},
        })
        const lowStockProducts = allProducts
            .filter((p) => p.currentStock <= p.reorderPoint)
            .slice(0, 10)

        //4.ธุรกรรมวันนี้
        const todayStart = new Date()
        todayStart.setHours(0,0,0,0)

        const todayMovementsCount = await prisma.stockMovement.count({
            where: {createAt: {gte: todayStart}}
        })

        //5.ข้อมูลกราฟ 7 วัน ย้อนหลัง (รับเข้า vs เบิกออก)
        const sevenDaysAgo = new Date()
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6)
        sevenDaysAgo.setHours(0,0,0,0)

        const recentMovements = await prisma.stockMovement.findMany({
            where: {createAt: {gte: sevenDaysAgo}},
            select: {type: true, quantity: true, createAt: true}
        })

        //จัดกลุ่มข้อมูลตามวัน
        const charData: Record<string, {in: number; out: number}> = {}
        for(let i = 0; i < 7; i++) {
            const date = new Date(sevenDaysAgo)
            date.setDate(date.getDate() + i)
            const key = date.toISOString().split('T')[0]
            charData[key] =  {in: 0, out: 0}
        }

        recentMovements.forEach((m) => {
            const key = m.createAt.toISOString().split('T')[0]
            if(charData[key]) {
                if(m.type === 'IN') charData[key].in += m.quantity
                else charData[key].out += m.quantity
            }
        })

        return NextResponse.json({
            summary: {
                totalProducts,
                totalStockValue,
                lowStockCount: lowStockProducts.length,
                todayMovementsCount,
            },
            lowStockProducts,
            charData,
        })
    } catch (error: any) {
        if(error.message === 'UNAUTHORIZED') {
            return NextResponse.json({error: 'กรุณาเข้าสู่ระบบ'}, {status: 401})
        }
        return NextResponse.json({error: 'เกิดข้อผิดพลาด'}, {status: 500})
    }
}