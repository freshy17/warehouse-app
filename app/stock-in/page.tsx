'use client'

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"

interface Product {
    id: number
    sku: string
    name: string
    currentStock: number
    unit: string
}

export default function StockInPage() {
    const router = useRouter()
    const [products, setProducts] = useState<Product[]>([])
    const [selectedProductId, setSelectedProductId] = useState('')
    const [quantity, setQuantity] = useState('')
    const [note, setNote] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        const token = localStorage.getItem('token')
        if(!token) {
            router.push('/login')
            return
        }
        fetchProducts(token)
    }, [])

    const fetchProducts = async (token: string) => {
        try {
            const res = await fetch('/api/products?limit=1000', {
                headers: {Authorization: `Bearer ${token}`},
            })
            const result = await res.json()
            setProducts(result.data)
        } catch (err) {
            setError('ไม่สามารถโหลดรายการสินค้าได้')
        }
    }

    const selectedProduct = products.find((p) => p.id === parseInt(selectedProductId))
    const previewStock = selectedProduct
        ? selectedProduct.currentStock + (parseInt(quantity) || 0)
        : null

    const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        const token = localStorage.getItem('token')
        if (!token) {
            router.push('/login')
            return
        }

        try {
            const res = await fetch('/api/stock-in', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    productId: parseInt(selectedProductId),
                    quantity: parseInt(quantity),
                    note,
                })
            })
 
            const data = await res.json()

            if (!res.ok) {
                setError(data.error || 'เกิดข้อผิดพลาด')
                setLoading(false)
                return
            }

            router.push('/products')
        } catch(err) {
            setError('ไม่สามารถเชื่อมต่อ server ได้')
            setLoading(false)
        }
    }

    return (
        <div style={{ padding: '24px', maxWidth: '460px', margin: '0 auto'}}>
            <h1>รับสินค้าเข้าคลัง</h1>

            {error && (
                <div style={{ color: 'red', marginBottom: '12px', fontSize: '14px'}}>
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '12px'}}>
                    <label>เลือกสินค้า</label>
                    <select
                        value={selectedProductId}
                        onChange={(e) => setSelectedProductId(e.target.value)}
                        required
                        style={{ width: '100%', padding: '8px', marginTop: '4px', border: '1px solid #ededed', borderRadius: '4px'}}
                    >
                        <option value="">เลือกสินค้า</option>
                        {products.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.sku} · {p.name} · (คงเหลือ {p.currentStock})
                            </option>
                        ))}
                    </select>
                </div>

                <div style={{marginBottom: '12px'}}>
                    <label>จำนวนที่รับเข้า</label>
                    <input 
                        type="number" 
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        required
                        min="1"
                        style={{ width: '100%', padding: '8px', marginTop: '4px', border: '1px solid #ededed', borderRadius: '4px'}}
                    />
                </div>

                <div style={{marginBottom: '12px'}}>
                    <label>หมายเหตุ (เช่น ชื่อซัพพลายเออร์)</label>
                    <input 
                        type="text" 
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        required
                        min="1"
                        style={{ width: '100%', padding: '8px', marginTop: '4px', border: '1px solid #ededed', borderRadius: '4px'}}
                    />
                </div>

                {selectedProduct && quantity && (
                    <div style={{ background: '#e6f4ea', padding: '10px 12px', borderRadius: '4px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between'}}>
                        <span>คงเหลือหลังรับเข้า</span>
                        <strong>
                            {selectedProduct.currentStock}  → {previewStock} {selectedProduct.unit}
                        </strong>
                    </div>
                )}

                <div style={{display: 'flex', gap: '8px', justifyContent: 'flex-end'}}>
                    <button type="button" onClick={() => router.push('/products')} style={{padding: '8px 16px', cursor: 'pointer'}}> 
                        ยกเลิก
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        style={{ padding: '8px 16px', background: '#000', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer'}}
                    >
                        {loading ? 'กำลังบันทึก...' : 'บันทึกรับเข้า'}
                    </button>
                </div>
            </form>
        </div>
    )

}