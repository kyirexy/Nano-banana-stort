import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'
import type { Project, Scene } from '@/lib/types'

const DATA_DIR = path.join(process.cwd(), 'data')
const PROJECTS_DIR = path.join(DATA_DIR, 'projects')
const PROJECTS_FILE = path.join(DATA_DIR, 'projects.json')
const SCENES_FILE = path.join(DATA_DIR, 'scenes.json')

// 读取项目数据
async function readProjects(): Promise<Project[]> {
  try {
    const data = await fs.readFile(PROJECTS_FILE, 'utf-8')
    return JSON.parse(data)
  } catch {
    return []
  }
}

// 读取场景数据
async function readScenes(): Promise<Scene[]> {
  try {
    const data = await fs.readFile(SCENES_FILE, 'utf-8')
    return JSON.parse(data)
  } catch {
    return []
  }
}

// 写入项目数据
async function writeProjects(projects: Project[]): Promise<void> {
  await fs.writeFile(PROJECTS_FILE, JSON.stringify(projects, null, 2))
}

// 写入场景数据
async function writeScenes(scenes: Scene[]): Promise<void> {
  await fs.writeFile(SCENES_FILE, JSON.stringify(scenes, null, 2))
}

// 加载已保存的项目
async function loadSavedProject(projectId: string) {
  const projectDir = path.join(PROJECTS_DIR, projectId)
  const projectFile = path.join(projectDir, 'project.json')
  const scenesFile = path.join(projectDir, 'scenes.json')
  
  // 读取项目数据
  const projectData = await fs.readFile(projectFile, 'utf-8')
  const project = JSON.parse(projectData)
  
  // 读取场景数据
  const scenesData = await fs.readFile(scenesFile, 'utf-8')
  const scenes = JSON.parse(scenesData)
  
  return { project, scenes }
}

// 将相对路径转换为 base64 数据
async function convertImageToBase64(projectDir: string, imagePath: string): Promise<string> {
  if (imagePath.startsWith('data:')) {
    return imagePath // 已经是 base64 数据
  }
  
  if (imagePath.startsWith('./images/')) {
    const fullPath = path.join(projectDir, imagePath)
    try {
      const imageBuffer = await fs.readFile(fullPath)
      const mimeType = path.extname(imagePath).slice(1) || 'png'
      return `data:image/${mimeType};base64,${imageBuffer.toString('base64')}`
    } catch (error) {
      console.warn(`Failed to load image ${imagePath}:`, error)
      return imagePath // 返回原路径
    }
  }
  
  return imagePath // 返回原路径
}

// POST /api/projects/[id]/load - 加载已保存的项目
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const projectId = params.id
    
    // 加载已保存的项目数据
    const { project, scenes } = await loadSavedProject(projectId)
    
    // 转换图片路径为 base64 数据
    const projectDir = path.join(PROJECTS_DIR, projectId)
    const convertedScenes = []
    
    for (const scene of scenes) {
      const convertedScene = { ...scene }
      
      // 转换主图片
      if (scene.imageUrl) {
        convertedScene.imageUrl = await convertImageToBase64(projectDir, scene.imageUrl)
      }
      
      // 转换变体图片
      if (scene.variations && scene.variations.length > 0) {
        convertedScene.variations = []
        for (const variation of scene.variations) {
          const convertedVariation = await convertImageToBase64(projectDir, variation)
          convertedScene.variations.push(convertedVariation)
        }
      }
      
      convertedScenes.push(convertedScene)
    }
    
    // 将项目数据恢复到主数据库
    const projects = await readProjects()
    const existingProjectIndex = projects.findIndex(p => p.id === projectId)
    
    if (existingProjectIndex !== -1) {
      // 更新现有项目
      projects[existingProjectIndex] = {
        ...project,
        lastEdited: new Date()
      }
    } else {
      // 添加新项目
      projects.push({
        ...project,
        lastEdited: new Date()
      })
    }
    
    await writeProjects(projects)
    
    // 将场景数据恢复到主数据库
    const allScenes = await readScenes()
    
    // 删除该项目的旧场景
    const filteredScenes = allScenes.filter(scene => scene.projectId !== projectId)
    
    // 添加新场景
    const updatedScenes = [...filteredScenes, ...convertedScenes]
    await writeScenes(updatedScenes)
    
    return NextResponse.json({
      success: true,
      data: {
        project: {
          ...project,
          lastEdited: new Date()
        },
        scenes: convertedScenes,
        message: 'Project loaded successfully'
      }
    })
    
  } catch (error) {
    console.error('Error loading project:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to load project'
    }, { status: 500 })
  }
}
