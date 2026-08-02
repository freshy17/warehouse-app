export const runtime = 'nodejs';

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
    try {
        const { name, email, password } = await req.json()

        if(!name || !email || !password) {
            return NextResponse.json(
                {error: 'กรุณากรอกข้อมูลให้ครบถ้วน'},
                {status: 400}
            )
        }

        const existingUser = await prisma.user.findUnique({ where: { email }})
        if(existingUser) {
            return NextResponse.json(
                {error: 'อีเมลนี้ถูกใช้งานไปแล้ว'},
                {status: 409}
            )
        }

        const passwordHash = await bcrypt.hash(password, 10)

        const user = await prisma.user.create({
            data: { name, email, passwordHash, role: 'STAFF'}
        })

        return NextResponse.json(
            {message: 'สมัครสมาชิกสำเร็จ', userId: user.id},
            {status: 201}
        )
    } catch (error) {
        console.error(error)
        return NextResponse.json(
            {error: 'เกิดข้อผิดพลาด กรุณาลองใหม่'},
            {status: 500}
        )
    }
}