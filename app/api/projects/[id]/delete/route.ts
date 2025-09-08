import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'
import type { Project } from '@/lib/types'

const DATA_DIR = path.join(process.cwd(), 'data')
const PROJECTS_DIR = path.join(DATA_DIR, 'projects')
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

// 递归删除目录
async function removeDir(dirPath: string) {
  try {
    const entries = await fs.readdir(dirPath, { withFileTypes: true })
    
    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name)
      if (entry.isDirectory()) {
        await removeDir(fullPath)
      } else {
        await fs.unlink(fullPath)
      }
    }
    
    await fs.rmdir(dirPath)
  } catch (error) {
    console.error(`Failed to remove directory ${dirPath}:`, error)
  }
}

// DELETE /api/projects/[id]/delete - 删除已保存的项目
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const projectId = params.id
    
    // 删除项目文件夹
    const projectDir = path.join(PROJECTS_DIR, projectId)
    try {
      await removeDir(projectDir)
    } catch (error) {
      console.warn(`Failed to remove project directory ${projectDir}:`, error)
    }
    
    // 从主项目列表中删除
    const projects = await readProjects()
    const filteredProjects = projects.filter(p => p.id !== projectId)
    await writeProjects(filteredProjects)
    
    return NextResponse.json({
      success: true,
      data: {
        projectId,
        message: 'Project deleted successfully'
      }
    })
    
  } catch (error) {
    console.error('Error deleting project:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to delete project'
    }, { status: 500 })
  }
}
