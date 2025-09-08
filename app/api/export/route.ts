import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'
// import JSZip from 'jszip' // 暂时注释，稍后安装

const DATA_DIR = path.join(process.cwd(), 'data')
const PROJECTS_FILE = path.join(DATA_DIR, 'projects.json')
const SCENES_FILE = path.join(DATA_DIR, 'scenes.json')

// 读取项目数据
async function readProjects() {
  try {
    const data = await fs.readFile(PROJECTS_FILE, 'utf-8')
    return JSON.parse(data)
  } catch {
    return []
  }
}

// 读取场景数据
async function readScenes() {
  try {
    const data = await fs.readFile(SCENES_FILE, 'utf-8')
    return JSON.parse(data)
  } catch {
    return []
  }
}

// POST /api/export - 导出项目
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { projectId, format = 'images' } = body

    if (!projectId) {
      return NextResponse.json({
        success: false,
        error: 'Project ID is required'
      }, { status: 400 })
    }

    // 获取项目数据
    const projects = await readProjects()
    const project = projects.find(p => p.id === projectId)
    
    if (!project) {
      return NextResponse.json({
        success: false,
        error: 'Project not found'
      }, { status: 404 })
    }

    // 获取场景数据
    const scenes = await readScenes()
    const projectScenes = scenes.filter(s => s.projectId === projectId)

    if (format === 'images') {
      // 暂时返回JSON格式的导出数据
      const exportData = {
        project: {
          title: project.title,
          pages: project.pages,
          style: project.style,
          language: project.language,
          createdAt: project.createdAt,
          lastEdited: project.lastEdited
        },
        scenes: projectScenes,
        exportInfo: {
          exportedAt: new Date().toISOString(),
          format: 'json',
          version: '1.0'
        }
      }
      
      return NextResponse.json({
        success: true,
        data: exportData,
        message: 'Project exported successfully (JSON format)'
      })
    }

    // 其他格式暂未实现
    return NextResponse.json({
      success: false,
      error: `Export format '${format}' not implemented yet`
    }, { status: 400 })

  } catch (error) {
    console.error('Error exporting project:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to export project'
    }, { status: 500 })
  }
}
