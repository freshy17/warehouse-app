'use client'

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { table } from "console"

interface DashboardData {
    summary: {
        totalProducts: number
        totalStockValue: number
        lowStockCount: number
        todayMovementsCount: number
    }
    lowStockProducts: {
        id: number
        name: string
        currentStock: number
        unit: string
    }[]
    chartData: Record<string, {in: number; out: number;}>
}

export default function DashboardPage() {
    const router = useRouter()
    const [data, setData] = useState<DashboardData | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const token = localStorage.getItem('token')

        if(!token) {
            router.push('/login')
            return
        }

        fetchDashboard(token)
    }, [])

    const fetchDashboard = async (token: string) => {
        try {
            const res = await fetch('/api/dashboard', {
                headers: {Authorization: `Bearer ${token}`},
            })

            if(res.status === 401) {
                localStorage.removeItem('token')
                localStorage.removeItem('user')
                router.push('/login')
                return
            }

            const result = await res.json()

            if(!res.ok) {
                setError(result.error || 'เกิดข้อผิดพลาด')
                setLoading(false)
                return
            }

            setData(result)
            setLoading(false)
        } catch (err) {
            setError('ไม่สามารถเชื่อมต่อ server ได้')
            setLoading(false)
        }
    }

    const handleLogout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        router.push('/login')
    }

    if(loading) {
        return <div style={{ padding: '24px'}}>กำลังโหลดข้อมูล...</div>
    }

    if(error) {
        return <div style={{ padding: '24px', color: 'red'}}>{error}</div>
    }

    if(!data) return null

    return (
        <div style={{ padding: '24px', maxWidth: '1000px', margin: '0 auto'}}>
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '24px'}}>
                <h1>ภาพรวมสินค้า</h1>
            </div>

            {/* การ์ดสรุป */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '32px'}}>
                <div style={{ padding: '16px', border: '1px solid #ddd', borderRadius: '8px'}}>
                    <p style={{color: '#666', fontSize: '13px', margin: '0 0 4px'}}>สินค้าทั้งหมด</p>
                    <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0}}>
                        {data.summary.totalProducts} SKU
                    </p>
                </div>

                <div style={{ padding: '16px', border: '1px solid #ddd', borderRadius: '8px'}}>
                    <p style={{color: '#666', fontSize: '13px', margin: '0 0 4px'}}>มูลค่าสต๊อกรวม</p>
                    <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0}}>
                        ฿{data.summary.totalStockValue.toLocaleString()}
                    </p>
                </div>

                <div style={{ padding: '16px', border: '1px solid #f5c542', borderRadius: '8px', background: '#fffbea'}}>
                    <p style={{color: '#8a6d00', fontSize: '13px', margin: '0 0 4px'}}>ใกล้หมด/หมดแล้ว</p>
                    <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0, color: '#8a6d00'}}>
                        {data.summary.lowStockCount} รายการ
                    </p>
                </div>

                <div style={{ padding: '16px', border: '1px solid #ddd', borderRadius: '8px'}}>
                    <p style={{color: '#666', fontSize: '13px', margin: '0 0 4px'}}>ธุรกรรมวันนี้</p>
                    <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0}}>
                        {data.summary.todayMovementsCount} รายการ
                    </p>
                </div>
            </div>

            {/* สินค้าใกล้หมด */}
            <div style={{ marginBottom: '32px'}}>
                <h3>สินค้าใกล้หมด</h3>
                {data.lowStockProducts.length === 0 ? (
                    <p style={{color: '#666'}}>ไม่มีสินค้าใกล้หมด</p>
                ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse'}}>
                        <thead>
                            <tr style={{ background: '#f5f5f5'}}>
                                <th style={{ textAlign: 'left', padding: '8px'}}>สินค้า</th>
                                <th style={{ textAlign: 'right', padding: '8px'}}>คงเหลือ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.lowStockProducts.map((product) => (
                                <tr key={product.id} style={{ borderTop: '1px solid #eee'}}>
                                    <td style={{ padding: '8px'}}>{product.name}</td>
                                    <td style={{ padding: '8px', textAlign: 'right', color: product.currentStock === 0 ? 'red' : '#c98a00'}}>
                                        {product.currentStock} {product.unit}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    )
}