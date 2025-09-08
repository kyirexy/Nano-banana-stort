import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'
import type { Project } from '@/lib/types'

const DATA_DIR = path.join(process.cwd(), 'data')
const PROJECTS_FILE = path.join(DATA_DIR, 'projects.json')

// 读取项目数据
async function readProjects(): Promise<Project[]> {
  try {
    const data = await fs.readFile(PROJECTS_FILE, 'utf-8')
    return JSON.parse(data)
  } catch {
    return []
  }
}

// 写入项目数据
async function writeProjects(projects: Project[]): Promise<void> {
  await fs.writeFile(PROJECTS_FILE, JSON.stringify(projects, null, 2))
}

// GET /api/projects/[id] - 获取单个项目
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const projects = await readProjects()
    const project = projects.find(p => p.id === params.id)

    if (!project) {
      return NextResponse.json({
        success: false,
        error: 'Project not found'
      }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: project
    })
  } catch (error) {
    console.error('Error reading project:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to read project'
    }, { status: 500 })
  }
}

// PUT /api/projects/[id] - 更新项目
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const projects = await readProjects()
    const projectIndex = projects.findIndex(p => p.id === params.id)

    if (projectIndex === -1) {
      return NextResponse.json({
        success: false,
        error: 'Project not found'
      }, { status: 404 })
    }

    // 更新项目
    projects[projectIndex] = {
      ...projects[projectIndex],
      ...body,
      lastEdited: new Date()
    }

    await writeProjects(projects)

    return NextResponse.json({
      success: true,
      data: projects[projectIndex]
    })
  } catch (error) {
    console.error('Error updating project:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to update project'
    }, { status: 500 })
  }
}

// DELETE /api/projects/[id] - 删除项目
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const projects = await readProjects()
    const projectIndex = projects.findIndex(p => p.id === params.id)

    if (projectIndex === -1) {
      return NextResponse.json({
        success: false,
        error: 'Project not found'
      }, { status: 404 })
    }

    // 删除项目
    projects.splice(projectIndex, 1)
    await writeProjects(projects)

    return NextResponse.json({
      success: true,
      message: 'Project deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting project:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to delete project'
    }, { status: 500 })
  }
}
