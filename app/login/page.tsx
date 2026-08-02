'use client'

import { useState } from "react"
import { useRouter } from "next/navigation"

export default function LoginPage() {
    const router = useRouter()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
        const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({email, password})
        })

        const data = await res.json()

        if(!res.ok) {
            setError(data.error || 'เกิดข้อผิดพลาด')
            setLoading(false)
            return
        }

        //เก็บ token และข้อมูล user ไว้ใน localStorage
        localStorage.setItem('token', data.token)
        localStorage.setItem('user', JSON.stringify(data.user))

        //พาไปหน้า Dashboard
        router.push('/dashboard')
        } catch(err) {
            setError('ไม่สามารถเชื่อมต่อ server ได้')
            setLoading(false)
        }
    }
 
    return (
        <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh'}}>
            <form onSubmit={handleSubmit} style={{ width: '320px', padding: '24px', border: '1px solid #ddd', borderRadius: '8px'}}>
                <h2>เข้าสู่ระบบ</h2>

                {error && (
                    <div style={{ color: 'red', marginBottom: '12px', fontSize: '14px'}}>
                        {error}
                    </div>
                )}

                <div style={{ marginBottom: '12px'}}>
                    <label>อีเมล</label>
                    <input 
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        style={{width: '100%', padding: '8px', marginTop: '4px', border: '1px solid #ededed', borderRadius: '4px'}} 
                    />
                </div>

                <div style={{ marginBottom: '16px'}}>
                    <label>รหัสผ่าน</label>
                    <input 
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        style={{width: '100%', padding: '8px', marginTop: '4px', border: '1px solid #ededed', borderRadius: '4px'}} 
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    style={{width: '100%', padding: '10px', background: '#000', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                >
                    {loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
                </button>
            </form>
        </div>
    )
}