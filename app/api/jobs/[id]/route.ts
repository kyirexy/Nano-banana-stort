import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'
import type { GenerationJob } from '@/lib/types'

const DATA_DIR = path.join(process.cwd(), 'data')
const JOBS_FILE = path.join(DATA_DIR, 'jobs.json')

// 读取任务数据
async function readJobs(): Promise<GenerationJob[]> {
  try {
    const data = await fs.readFile(JOBS_FILE, 'utf-8')
    return JSON.parse(data)
  } catch {
    return []
  }
}

// GET /api/jobs/[id] - 获取任务状态
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const jobs = await readJobs()
    const job = jobs.find(j => j.id === params.id)

    if (!job) {
      return NextResponse.json({
        success: false,
        error: 'Job not found'
      }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: job
    })
  } catch (error) {
    console.error('Error reading job:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to read job'
    }, { status: 500 })
  }
}
