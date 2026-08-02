'use client'

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"

interface Product {
    id: number
    sku: string
    name: string
    currentStock: number
    reorderPoint: number
    unitPrice: number
    unit: string
    category: {id: number; name: string;}
}

interface ProductsResponse {
    data: Product[]
    pagination: {
        page: number
        limit: number
        total: number
        totalPages: number
    }
}

export default function ProductsPage() {
    const router = useRouter()
    const [products, setProducts] = useState<Product[]>([])
    const [pagination, setPagination] = useState({page:1, totalPages: 1, total: 0})
    const [search, setSearch] = useState('')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const token = localStorage.getItem('token')
        if(!token) {
            router.push('/login')
            return
        }
        fetchProducts(token, 1, '')
    }, [])

    const fetchProducts = async (token: string, page: number, searchTerm: string) => {
        setLoading(true)
        try {
            const params = new URLSearchParams({
                page: page.toString(),
                limit: '10',
                search: searchTerm
            })

            const res = await fetch(`/api/products?${params.toString()}`, {
                headers: {Authorization: `Bearer ${token}`}
            })

            if(res.status === 401) {
                router.push('/login')
                return
            }

            const result: ProductsResponse = await res.json()

            if(!res.ok) {
                setError('เกิดข้อผิดพลาด')
                setLoading(false)
                return
            }
            setProducts(result.data)
            setPagination({
                page: result.pagination.page,
                totalPages: result.pagination.totalPages,
                total: result.pagination.total,
            })
            setLoading(false)
        } catch (err) {
            setError('ไม่สามารถเชื่อมต่อ server ได้')
            setLoading(false)
        }
    }

    const handleSearch = (e: React.SyntheticEvent<HTMLFormElement>) => {
        e.preventDefault()
        const token = localStorage.getItem('token')
        if(!token) return
        fetchProducts(token, 1, search) //ค้นหาใหม่ ต้อง reset กลับหน้า 1 เสมอ
    }

    const gotoPage = (newPage: number) => {
        const token = localStorage.getItem('token')
        if(!token) return
        fetchProducts(token, newPage, search)
    }

    const getStockStatus = (product: Product) => {
        if(product.currentStock === 0) return { label: 'หมด', color: 'red'}
        if(product.currentStock <= product.reorderPoint) return { label: 'ใกล้หมด', color: '#c98a00'}
        return {label: 'ปกติ', color: 'green'}
    }

    if(error) {
        return <div style={{padding: '24px', color: 'red'}}>{error}</div>
    }

    return (
        <div style={{ padding: '24px', maxWidth: '900px', margin: '0 auto'}}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px'}}>
                <h1>รายการสินค้า</h1>
                <button
                    onClick={() => router.push('/products/new')}
                    style={{ padding: '8px 16px', background: '#000', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer'}}
                >
                    + เพิ่มสินค้า
                </button>
            </div>

            <form onSubmit={handleSearch} style={{ marginBottom: '16px'}}>
                <input
                    type="text"
                    placeholder="ค้นหาชื่อสินค้าหรือ SKU"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{ width: '300px', padding: '8px', border: '1px solid #ededed', borderRadius: '4px'}}
                />
                <button type="submit" style={{ padding: '8px 16px', marginLeft: '8px', cursor: 'pointer', background: '#7af5f9', borderRadius: '4px'}}>
                    ค้นหา
                </button>
            </form>

            {loading ? (
                <div>กำลังโหลดข้อมูล...</div>
            ) : (
                <>
                    <table style={{ width: '100%', borderCollapse: 'collapse'}}>
                        <thead>
                            <tr style={{ background: '#f5f5f5'}}>
                                <th style={{ textAlign: 'left', padding: '8px'}}>SKU</th>
                                <th style={{ textAlign: 'left', padding: '8px'}}>ชื่อสินค้า</th>
                                <th style={{ textAlign: 'left', padding: '8px'}}>หมวดหมู่</th>
                                <th style={{ textAlign: 'right', padding: '8px'}}>คงเหลือ</th>
                                <th style={{ textAlign: 'right', padding: '8px'}}>ราคา</th>
                                <th style={{ textAlign: 'center', padding: '8px'}}>สถานะ</th>
                                <th style={{ textAlign: 'center', padding: '8px'}}>จัดการ</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.length === 0 ? (
                                <tr>
                                    <td colSpan={7} style={{ padding: '16px', textAlign: 'center', color: '#666'}}>
                                        ไม่พบสินค้า
                                    </td>
                                </tr>
                            ) : (
                                products.map((product) => {
                                    const status = getStockStatus(product)
                                    return (
                                        <tr key={product.id} style={{borderTop: '1px solid #eee'}}>
                                            <td style={{ padding: '8px'}}>{product.sku}</td>
                                            <td style={{ padding: '8px'}}>{product.name}</td>
                                            <td style={{ padding: '8px'}}>{product.category.name}</td>
                                            <td style={{ padding: '8px', textAlign: 'right'}}>{product.currentStock}</td>
                                            <td style={{ padding: '8px', textAlign: 'right'}}>
                                                ฿{Number(product.unitPrice).toLocaleString()}
                                            </td>
                                            <td style={{ padding: '8px', textAlign: 'center'}}>
                                                <span style={{ color: status.color}}>{status.label}</span>
                                            </td>
                                            <td style={{padding: '8px', textAlign: 'center'}}>
                                                <button
                                                    onClick={() => router.push(`/products/${product.id}/edit`)}
                                                    style={{ padding: '4px 10px', fontSize: '13px', cursor: 'pointer',}}
                                                >
                                                    แก้ไข
                                                </button>
                                            </td>
                                        </tr>
                                    )
                                })
                            )}
                        </tbody>
                    </table>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px'}}>
                        <span style={{ fontSize: '14px', color: '#666'}}>
                            ทั้งหมด {pagination.total} รายการ
                        </span>
                        <div>
                            <button
                                onClick={() => gotoPage(pagination.page - 1)}
                                disabled={pagination.page === 1}
                                style={{ padding: '6px 12px', marginLeft: '8px', marginRight: '8px', cursor: 'pointer', background: '#ffc4c4', borderRadius: '4px'}}
                            >
                                ก่อนหน้า
                            </button>
                            <span style={{ fontSize: '14px' }}>
                                หน้า {pagination.page} จาก {pagination.totalPages || 1}
                            </span>
                            <button
                                onClick={() => gotoPage(pagination.page + 1)}
                                disabled={pagination.page === pagination.totalPages}
                                style={{ padding: '6px 12px', marginLeft: '8px', cursor: 'pointer', marginRight: '8px', background: '#ffc4c4', borderRadius: '4px'}}
                            >
                                ถัดไป
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    )
}