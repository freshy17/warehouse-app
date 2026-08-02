export const runtime = 'nodejs';

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from 'jsonwebtoken'
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
    try {
        const { email, password } = await req.json()

        if(!email || !password) {
            return NextResponse.json(
                { error: 'กรุณากรอกอีเมลและรหัสผ่าน' },
                { status: 400 }
            )
        }

        //หา user จาก email
        const user = await prisma.user.findUnique({ where: { email } })
        if(!user) {
            return NextResponse.json(
                { error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' },
                { status: 401 }
            )
        }

        //เทียบ password ที่กรอกกับ hash ที่เก็บไว้
        const isPasswordValid = await bcrypt.compare(password, user.passwordHash)
        if(!isPasswordValid) {
            return NextResponse.json(
                { error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' },
                { status: 401 }
            )
        }

        //สร้าง JWT token
        const token = jwt.sign(
            { userId: user.id, role: user.role},
            process.env.JWT_SECRET!,
            { expiresIn: '7d'}
        )

        return NextResponse.json({
            message: 'เข้าสู่ระบบสำเร็จ',
            token,
            user: { id: user.id, name: user.name, email: user.email, role: user.role}
        })
    } catch (error) {
      console.log(error)
      return NextResponse.json(
        { error: 'เกิดข้อผิดพลาด กรุณาลองใหม่' },
        { status : 500}
      )
    }
}