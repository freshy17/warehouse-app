'use client'

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"

interface Category {
    id: number
    name: string
}

export default function EditProductPage() {
    const router = useRouter()
    const params = useParams()
    const productId = params.id as string

    const [categories, setCategories] = useState<Category[]>([])
    const[error, setError] =  useState('')
    const[loading, setLoading] =  useState(false)
    const[initialLoading, setInitialLoading] =  useState(true)

    const [sku, setSku] = useState('')
    const [name, setName] = useState('')
    const [categoryId, setCategoryId] = useState('')
    const [unitPrice, setUnitPrice] = useState('')
    const [unit, setUnit] = useState('')
    const [currentStock, setCurrentStock] = useState(0)
    const [reorderPoint, setReorderPoint] = useState('')
    const [description, setDescription] = useState('')

    useEffect(() => {
        const token = localStorage.getItem('token')
        if(!token) {
            router.push('/login')
            return
        }
        loadData(token)
    }, [])

    const loadData = async (token: string) => {
        try {
            const [productRes, categoriesRes] = await Promise.all([
                fetch(`/api/products/${productId}`, {
                    headers: {Authorization: `Bearer ${token}`},
                }),
                fetch(`/api/categories`, {
                    headers: {Authorization: `Bearer ${token}`},
                }),
            ])

            const productResult = await productRes.json()
            const categoriesResult = await categoriesRes.json()

            if(!productRes.ok) {
                setError(productResult.error || 'ไม่พบสินค้านี้')
                setInitialLoading(false)
                return
            }

            const product = productResult.data
            setSku(product.sku)
            setName(product.name)
            setCategoryId(product.categoryId.toString())
            setUnitPrice(product.unitPrice.toString())
            setUnit(product.unit)
            setCurrentStock(product.currentStock)
            setReorderPoint(product.reorderPoint.toString())
            setDescription(product.description || '') 

            setCategories(categoriesResult.data)
            setInitialLoading(false)

        } catch (err) {
            setError('ไม่สามารถโหลดข้อมูลได้')
            setInitialLoading(false)
        }
    }

    const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) =>  {
        e.preventDefault()
        setError('')
        setLoading(true)

        const token = localStorage.getItem('token')
        if(!token) {
            router.push('/login')
            return
        }

        try {
            const res = await fetch(`/api/products/${productId}`, {
                method: 'PUT', 
                headers: {
                    'Content-Type': 'application/json', 
                    Authorization: `Bearer ${token},`
                },
                body: JSON.stringify({
                    name,
                    categoryId: parseInt(categoryId),
                    unit,
                    reorderPoint: reorderPoint ? parseInt(reorderPoint) : 0,
                    description,
                })
            })

            const data = await res.json()

            if(!res.ok) {
                setError(data.error || 'เกิดข้อผิดพลาด')
                setLoading(false)
                return
            }

            router.push('/products')

        } catch (error) {
            setError('ไม่สามารถเชื่อมต่อ server ได้')
            setLoading(false)
        }
    }

    if (initialLoading) {
        return <div style={{padding: '24px'}}>กำลังโหลดข้อมูล...</div>
    }

    return (
        <div style={{ padding: '24px', maxWidth: '480px', margin: '0 auto'}}>
            <h1>แก้ไขสินค้า</h1>

            {error && (
                <div style={{ color: 'red', marginBottom: '12px', fontSize: '14px'}}>
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '12px'}}>
                    <label>SKU (แก้ไขไม่ได้)</label>
                    <input 
                        type="text" 
                        value={sku}
                        disabled
                        style={{width: '100%', padding: '8px', marginTop: '4px', background: '#f5f5f5', border: '1px solid #ededed', borderRadius: '4px'}}
                    />

                </div>

                <div style={{ marginBottom: '12px'}}>
                    <label>ชื่อสินค้า</label>
                    <input 
                        type="text" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        style={{width: '100%', padding: '8px', marginTop: '4px', border: '1px solid #ededed', borderRadius: '4px'}}
                    />
                </div>

                <div style={{ marginBottom: '12px'}}>
                    <label>หมวดหมู่</label>
                    <select 
                        value={categoryId}
                        onChange={(e) => setCategoryId(e.target.value)}
                        required
                        style={{width: '100%', padding: '8px', marginTop: '4px', border: '1px solid #ededed', borderRadius: '4px'}}
                    >
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                                {cat.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div style={{ display: 'flex', gap: '12px',marginBottom: '12px'}}>
                    <div style={{flex: 1}}>
                        <label>ราคาต่อหน่วย</label>
                        <input 
                        type="number" 
                        value={unitPrice}
                        onChange={(e) => setUnitPrice(e.target.value)}
                        required
                        min="0"
                        step="0.01"
                        style={{width: '100%', padding: '8px', marginTop: '4px', border: '1px solid #ededed', borderRadius: '4px'}}
                        />
                    </div>
                    <div style={{flex: 1}}>
                        <label>หน่วยนับ</label>
                        <input 
                        type="text" 
                        value={unit}
                        onChange={(e) => setUnit(e.target.value)}
                        required
                        min="0"
                        step="0.01"
                        style={{width: '100%', padding: '8px', marginTop: '4px', border: '1px solid #ededed', borderRadius: '4px'}}
                        />
                    </div>
                </div>

                <div style={{ marginBottom: '12px'}}>
                    <label>จำนวนคงเหลือ (แก้ไขผ่านหน้ารับเข้า/เบิกออกเท่านั้น)</label>
                    <input 
                        type="number" 
                        value={currentStock}
                        disabled
                        style={{width: '100%', padding: '8px', marginTop: '4px', background: '#f5f5f5', border: '1px solid #ededed', borderRadius: '4px'}}
                    />
                </div>

                 <div style={{ marginBottom: '12px'}}>
                    <label>จุดสั่งซื้อขั้นต่ำ</label>
                    <input 
                        type="number" 
                        value={reorderPoint}
                        onChange={(e) => setReorderPoint(e.target.value)}
                        min="0"
                        style={{width: '100%', padding: '8px', marginTop: '4px', border: '1px solid #ededed', borderRadius: '4px'}}
                    />
                </div>

                 <div style={{ marginBottom: '16px'}}>
                    <label>คำอธิบาย</label>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        style={{width: '100%', padding: '8px', marginTop: '4px', minHeight: '60px', border: '1px solid #ededed', borderRadius: '4px'}}
                    />
                </div>

                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', cursor: 'pointer'}}>
                    <button type="button" onClick={() => router.push('/products')}  style={{padding: '8px 16px',cursor: 'pointer'}}>
                        ยกเลิก
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        style={{ padding: '8px 16px', background: '#000', color: '#fff' , border: 'none', borderRadius: '4px', cursor: 'pointer'}}
                    >
                        {loading ? 'กำลังบันทึก...' : 'บันทึกการแก้ไข'}
                    </button>
                </div>
            </form>
        </div>
    )
}