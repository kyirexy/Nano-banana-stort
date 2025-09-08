import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'

const DATA_DIR = path.join(process.cwd(), 'data')
const PROJECTS_DIR = path.join(DATA_DIR, 'projects')

// 确保目录存在
async function ensureDir(dirPath: string) {
  try {
    await fs.access(dirPath)
  } catch {
    await fs.mkdir(dirPath, { recursive: true })
  }
}

// 获取已保存的项目列表
async function getSavedProjects() {
  try {
    await ensureDir(PROJECTS_DIR)
    
    const entries = await fs.readdir(PROJECTS_DIR, { withFileTypes: true })
    const projectDirs = entries.filter(entry => entry.isDirectory())
    
    const savedProjects = []
    
    for (const dir of projectDirs) {
      const projectDir = path.join(PROJECTS_DIR, dir.name)
      const projectFile = path.join(projectDir, 'project.json')
      
      try {
        const projectData = await fs.readFile(projectFile, 'utf-8')
        const project = JSON.parse(projectData)
        
        // 检查是否有缩略图
        const thumbnailPath = path.join(projectDir, 'thumbnail.png')
        let hasThumbnail = false
        try {
          await fs.access(thumbnailPath)
          hasThumbnail = true
        } catch {
          hasThumbnail = false
        }
        
        // 获取场景数量
        const scenesFile = path.join(projectDir, 'scenes.json')
        let sceneCount = 0
        try {
          const scenesData = await fs.readFile(scenesFile, 'utf-8')
          const scenes = JSON.parse(scenesData)
          sceneCount = scenes.length
        } catch {
          sceneCount = 0
        }
        
        savedProjects.push({
          ...project,
          hasThumbnail,
          sceneCount,
          projectPath: projectDir
        })
      } catch (error) {
        console.warn(`Failed to read project ${dir.name}:`, error)
      }
    }
    
    // 按最后编辑时间排序
    return savedProjects.sort((a, b) => 
      new Date(b.lastEdited).getTime() - new Date(a.lastEdited).getTime()
    )
    
  } catch (error) {
    console.error('Error reading saved projects:', error)
    return []
  }
}

// GET /api/projects/saved - 获取所有已保存的项目
export async function GET() {
  try {
    const savedProjects = await getSavedProjects()
    
    return NextResponse.json({
      success: true,
      data: savedProjects
    })
    
  } catch (error) {
    console.error('Error getting saved projects:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to get saved projects'
    }, { status: 500 })
  }
}
