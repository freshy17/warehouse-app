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

export default function StockOutPage() {
    const router = useRouter()
    const [products, setProducts] = useState<Product[]>([])
    const [selectedProductId, setSelectedProductId] = useState('')
    const [quantity, setQuantity] = useState('')
    const [reason, setReason] = useState('ขาย')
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
    const qtyNumber = parseInt(quantity) || 0
    const previewStock = selectedProduct ? selectedProduct.currentStock - qtyNumber : null
    const isExceeding = selectedProduct ? qtyNumber > selectedProduct.currentStock : false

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
            const res = await fetch('/api/stock-out', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json', 
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    productId: parseInt(selectedProductId),
                    quantity: qtyNumber,
                    reason,
                    note,
                })
            })

            const data = await res.json()

            if(!res.ok) {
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
            <h1>เบิกสินค้าออก</h1>

            {error && (
                <div style={{color: 'red', marginBottom: '12px', fontSize: '14px'}}>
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
                        style={{width: '100%', padding: '8px', marginTop: '4px', border: '1px solid #ededed', borderRadius: '4px'}}
                    >
                        <option value="">เลือกสินค้า</option>
                        {products.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.sku} · {p.name} (คงเหลือ {p.currentStock})
                            </option>
                        ))}
                    </select>
                </div>

                <div style={{ display: 'flex', gap: '12px', marginBottom: '12px'}}>
                    <div style={{ flex: 1}}>
                        <label>จำนวนที่เบิก</label>
                        <input 
                            type="number"
                            value={quantity}
                            onChange={(e) => setQuantity(e.target.value)}
                            required
                            min="1"
                            style={{ width: '100%', padding: '8px', marginTop: '4px', border: '1px solid #ededed', borderRadius: '4px'}} 
                        />
                    </div>
                    <div style={{ flex: 1}}>
                        <label>เหตุผลการเบิก</label>
                        <select
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            required
                            style={{ width: '100%', padding: '8px', marginTop: '4px', border: '1px solid #ededed', borderRadius: '4px'}} 
                        >
                            <option value="ขาย">ขาย</option>
                            <option value="เสียหาย">เสียหาย</option>
                            <option value="อื่นๆ">อื่นๆ</option>
                        </select>
                    </div>
                </div>

                <div style={{ marginBottom: '12px'}}>
                    <label>หมายเหตุ</label>
                    <input 
                        type="text" 
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        style={{ width: '100%', padding: '8px', marginTop: '4px', border: '1px solid #ededed', borderRadius: '4px'}}
                    />
                </div>

                {selectedProduct && quantity && (
                    <div
                        style={{
                            background: isExceeding ? '#fde8e8' : '#e6f4ea',
                            color: isExceeding ? 'c92a2a' : '#000',
                            padding: '10px 12px',
                            borderRadius: '4px',
                            marginBottom: '8px',
                            display: 'flex',
                            justifyContent: 'space-between'
                        }}
                    >
                        <span>คงเหลือหลังเบิกออก</span>
                        <strong>
                            {selectedProduct.currentStock} → {previewStock} {selectedProduct.unit}
                        </strong>
                    </div>
                )}

                {isExceeding && (
                    <div style={{ color: 'red', fontSize: '14px', marginBottom: '16px'}}>
                        จำนวนที่เบิกออกมากกว่าสต๊อกที่มี ไม่สามารถบันทึกได้
                    </div>
                )}

                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end'}}>
                    <button type="button" onClick={() => router.push('/products')} style={{padding: '8px 16px', cursor: 'pointer'}}>
                        ยกเลิก
                    </button>
                    <button
                        type="submit"
                        disabled={loading || isExceeding}
                        style={{
                            padding: '8px 16px',
                            background: '#000',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '4px',
                            opacity: isExceeding ? 0.5 : 1,
                            cursor: isExceeding ? 'not-allowed' : 'pointer'
                        }}
                    >
                        {loading ? 'กำลังบันทึก...' : 'บันทึกเบิกออก'}
                    </button>
                </div>
            </form>
        </div>
    )
}