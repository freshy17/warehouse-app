'use client'

import { link } from 'fs'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'

export default function Navbar() {
    const pathname = usePathname()
    const router = useRouter()

    //ไม่แสดง navbar ในหน้า login
    if (pathname === '/login') return null;

    const handleLogout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        router.push('/login')
    }

    const linkStyle = (path: string) => ({
        padding: '8px 16px',
        textDecoration: 'none',
        color: pathname === path ? '#000' : '#666',
        fontWeight: pathname === path ? 'bold' : 'normal',
        borderBottom: pathname === path ? '2px solid #000' : '2px solid transparent'
    })

    return (
        <nav
            style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0 24px',
                borderBottom: '1px solid #eee'
            }}
        >
            <div style={{ display: 'flex'}}>
                <Link href="/dashboard" style={linkStyle('/dashboard')}>
                    ภาพรวม
                </Link>
                <Link href="/products" style={linkStyle('/products')}>
                    สินค้า
                </Link>
                <Link href="/stock-in" style={linkStyle('/stock-in')}>
                    รับเข้า
                </Link>
                <Link href="/stock-out" style={linkStyle('/stock-out')}>
                    เบิกออก
                </Link>
            </div>

            <button onClick={handleLogout} style={{ padding: '8px 16px', color: 'red', cursor: 'pointer'}}>
                ออกจากระบบ
            </button>
        </nav>
    ) 
}