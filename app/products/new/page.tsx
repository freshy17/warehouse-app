'use client'

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { ServerResponse } from "http"

interface Category {
    id: number
    name: string
}

export default function NewProductPage() {
    const router = useRouter()
    const [categories, setCategories] = useState<Category[]>([])
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const [sku, setSku] = useState('')
    const [name, setName] = useState('')
    const [categoryId, setCategoryId] = useState('')
    const [unitPrice, setUnitPrice] = useState('')
    const [unit, setUnit] = useState('')
    const [currentStock, setCurrentStock] = useState('')
    const [reorderPoint, setReorderPoint] = useState('')
    const [description, setDescription] = useState('')

    useEffect(() => {
        const token = localStorage.getItem('token')
        if(!token) {
            router.push('/login')
            return
        }
        fetchCategories(token)
    }, [])

    const fetchCategories = async (token: string) => {
        try {
            const res = await fetch('/api/categories', {
                headers: {Authorization: `Bearer ${token}`}
            })
            const result = await res.json()
            setCategories(result.data)
        } catch (err) {
            setError('ไม่สามารถโหลดหมวดหมู่ได้')
        }
    }

    const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        const token = localStorage.getItem('token')
        if(!token) {
            router.push('/login')
            return
        }

        try {
            const res = await fetch('/api/products', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    sku,
                    name,
                    categoryId: parseInt(categoryId),
                    unitPrice: parseInt(unitPrice),
                    unit,
                    currentStock: currentStock ? parseInt(currentStock) : 0,
                    reorderStock: reorderPoint ? parseInt(reorderPoint) : 0,
                    description
                })
            })

            const data = await res.json()

            if(!res.ok) {
                setError(data.error || 'เกิดข้อผิดพลาด')
                setLoading(false)
                return
            }

            router.push('/products')
        } catch (err) {
            setError('ไม่สามารถเชื่อมต่อ server ได้')
            setLoading(false)
        }
    }

    return (
        <div style={{ padding: '24px', maxWidth: '480px', margin: '0 auto'}}>
            <h1>เพิ่มสินค้าใหม่</h1>

            {error && (
                <div style={{ color: 'red', marginBottom: '12px', fontSize: '14px'}}>
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '12px'}}>
                    <label>SKU</label>
                    <input
                        type="text"
                        value={sku}
                        onChange={(e) => setSku(e.target.value)}
                        required
                        style={{ width: '100%', padding: '8px', marginTop: '4px', border: '1px solid #ededed', borderRadius: '4px'}}
                    />
                </div>

                <div style={{ marginBottom: '12px'}}>
                    <label>ขื่อสินค้า</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        style={{ width: '100%', padding: '8px', marginTop: '4px', border: '1px solid #ededed', borderRadius: '4px'}}
                    />
                </div>

                <div style={{ marginBottom: '12px'}}>
                    <label>หมวดหมู่</label>
                    <select
                        value={categoryId}
                        onChange={(e) => setCategoryId(e.target.value)}
                        required
                        style={{ width: '100%', padding: '8px', marginTop: '4px', border: '1px solid #ededed', borderRadius: '4px'}}
                    >
                        <option value="">เลือกหมวดหมู่</option>
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                                {cat.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div style={{ display: 'flex', gap: '12px', marginBottom: '12px'}}>
                    <div style={{ flex: 1}}>
                        <label>ราคาต่อหน่วย</label>
                        <input
                            type="number"
                            value={unitPrice}
                            onChange={(e) => setUnitPrice(e.target.value)}
                            required
                            min="0"
                            step="0.01"
                            style={{ width: '100%', padding: '8px', marginTop: '4px', border: '1px solid #ededed', borderRadius: '4px'}}
                        />
                    </div>
                    <div style={{ flex: 1}}>
                        <label>หน่วยนับ</label>
                        <input
                            type="text"
                            value={unit}
                            onChange={(e) => setUnit(e.target.value)}
                            required
                            placeholder="ชิ้น"
                            style={{ width: '100%', padding: '8px', marginTop: '4px', border: '1px solid #ededed', borderRadius: '4px'}}
                        />
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '12px', marginBottom: '12px'}}>
                      <div style={{ flex: 1}}>
                        <label>จำนวนคงเหลือเริ่มต้น</label>
                        <input
                            type="number"
                            value={currentStock}
                            onChange={(e) => setCurrentStock(e.target.value)}
                            required
                            placeholder="ชิ้น"
                            style={{ width: '100%', padding: '8px', marginTop: '4px', border: '1px solid #ededed', borderRadius: '4px'}}
                        />
                    </div> 
                    <div style={{ flex: 1}}>
                        <label>จุดสั่งซื้อต่ำสุด</label>
                        <input
                            type="number"
                            value={reorderPoint}
                            onChange={(e) => setReorderPoint(e.target.value)}
                            required
                            placeholder="ชิ้น"
                            style={{ width: '100%', padding: '8px', marginTop: '4px', border: '1px solid #ededed', borderRadius: '4px'}}
                        />
                    </div>
                </div>

                <div style={{ marginBottom: '16px'}}>
                    <label>คำอธิบาย (ไม่บังคับ)</label>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        style={{ width: '100%', padding: '8px', marginTop: '4px', minHeight: '60px', border: '1px solid #ededed', borderRadius: '4px'}}
                    />
                </div>

                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end'}}>
                    <button
                        type="button"
                        onClick={() => router.push('/products')}
                        style={{ padding: '8px 16px', cursor: 'pointer'}}
                    >
                        ยกเลิก
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        style={{ padding: '8px 16px', background: '#000', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer'}}
                    >
                        {loading ? 'กำลังบันทึก...' : 'บันทึก'}
                    </button>
                </div>
            </form>
        </div>
    )
}
