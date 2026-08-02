import { NextRequest } from "next/server";
import jwt from "jsonwebtoken";

interface TokenPayload {
    userId: number;
    role: 'ADMIN' | 'STAFF'
}

//ดึงและตรวจสอบ token จาก request
export function verifyAuth(req: NextRequest): TokenPayload {
    const authHeader = req.headers.get('authorization')
    
    if(!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new Error('UNAUTHORIZED')
    }

    const token = authHeader.split(' ')[1]

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as TokenPayload
        return decoded
    }catch {
        throw new Error('UNAUTHORIZED')
    }
}

//เช็คว่าต้องเป็น Admin เท่านั้น
export function requireAdmin(req: NextRequest): TokenPayload {
    const user = verifyAuth(req)
    if(user.role !== 'ADMIN') {
        throw new Error('FORBIDDEN')
    }
    return user
}