import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'
import { writeFile } from 'fs/promises'

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads')

// 确保上传目录存在
async function ensureUploadDir() {
  try {
    await fs.access(UPLOAD_DIR)
  } catch {
    await fs.mkdir(UPLOAD_DIR, { recursive: true })
  }
}

// 生成唯一文件名
function generateFileName(originalName: string): string {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substr(2, 9)
  const ext = path.extname(originalName)
  return `${timestamp}-${random}${ext}`
}

// POST /api/assets/upload - 上传文件
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({
        success: false,
        error: 'No file provided'
      }, { status: 400 })
    }

    // 验证文件类型
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({
        success: false,
        error: 'Invalid file type. Only JPEG, PNG, and WebP are allowed.'
      }, { status: 400 })
    }

    // 验证文件大小 (5MB)
    const maxSize = 5 * 1024 * 1024
    if (file.size > maxSize) {
      return NextResponse.json({
        success: false,
        error: 'File too large. Maximum size is 5MB.'
      }, { status: 400 })
    }

    await ensureUploadDir()

    // 生成文件名并保存
    const fileName = generateFileName(file.name)
    const filePath = path.join(UPLOAD_DIR, fileName)
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    await writeFile(filePath, buffer)

    // 返回文件信息
    const fileUrl = `/uploads/${fileName}`
    
    return NextResponse.json({
      success: true,
      data: {
        id: `asset-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        url: fileUrl,
        fileName: fileName,
        originalName: file.name,
        size: file.size,
        type: file.type,
        width: null, // 可以后续添加图片尺寸检测
        height: null,
        hash: null // 可以后续添加文件哈希
      }
    })
  } catch (error) {
    console.error('Error uploading file:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to upload file'
    }, { status: 500 })
  }
}
