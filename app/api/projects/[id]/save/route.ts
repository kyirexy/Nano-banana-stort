import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'
import type { Project, Scene } from '@/lib/types'

const DATA_DIR = path.join(process.cwd(), 'data')
const PROJECTS_DIR = path.join(DATA_DIR, 'projects')
const PROJECTS_FILE = path.join(DATA_DIR, 'projects.json')
const SCENES_FILE = path.join(DATA_DIR, 'scenes.json')

// 确保目录存在
async function ensureDir(dirPath: string) {
  try {
    await fs.access(dirPath)
  } catch {
    await fs.mkdir(dirPath, { recursive: true })
  }
}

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

// 保存项目完整数据到独立文件夹
async function saveProjectToFolder(project: Project, scenes: Scene[]) {
  const projectDir = path.join(PROJECTS_DIR, project.id)
  await ensureDir(projectDir)
  
  // 保存项目基本信息
  const projectData = {
    ...project,
    savedAt: new Date().toISOString(),
    version: '1.0'
  }
  
  await fs.writeFile(
    path.join(projectDir, 'project.json'),
    JSON.stringify(projectData, null, 2)
  )
  
  // 保存场景数据
  const projectScenes = scenes.filter(scene => scene.projectId === project.id)
  await fs.writeFile(
    path.join(projectDir, 'scenes.json'),
    JSON.stringify(projectScenes, null, 2)
  )
  
  // 创建图片目录
  const imagesDir = path.join(projectDir, 'images')
  await ensureDir(imagesDir)
  
  // 保存场景图片
  for (const scene of projectScenes) {
    if (scene.imageUrl && scene.imageUrl.startsWith('data:')) {
      // 处理 base64 图片数据
      const base64Data = scene.imageUrl.split(',')[1]
      const mimeType = scene.imageUrl.split(';')[0].split(':')[1]
      const extension = mimeType.split('/')[1] || 'png'
      
      const imagePath = path.join(imagesDir, `scene-${scene.id}.${extension}`)
      await fs.writeFile(imagePath, base64Data, 'base64')
      
      // 更新场景数据中的图片路径
      scene.imageUrl = `./images/scene-${scene.id}.${extension}`
    }
    
    // 保存场景变体图片
    if (scene.variations && scene.variations.length > 0) {
      const variationsDir = path.join(imagesDir, 'variations')
      await ensureDir(variationsDir)
      
      for (let i = 0; i < scene.variations.length; i++) {
        const variation = scene.variations[i]
        if (variation && variation.startsWith('data:')) {
          const base64Data = variation.split(',')[1]
          const mimeType = variation.split(';')[0].split(':')[1]
          const extension = mimeType.split('/')[1] || 'png'
          
          const variationPath = path.join(variationsDir, `scene-${scene.id}-var-${i}.${extension}`)
          await fs.writeFile(variationPath, base64Data, 'base64')
          
          // 更新变体数据中的图片路径
          scene.variations[i] = `./images/variations/scene-${scene.id}-var-${i}.${extension}`
        }
      }
    }
  }
  
  // 重新保存更新后的场景数据
  await fs.writeFile(
    path.join(projectDir, 'scenes.json'),
    JSON.stringify(projectScenes, null, 2)
  )
  
  // 创建项目缩略图（使用第一个场景的图片）
  if (projectScenes.length > 0 && projectScenes[0].imageUrl) {
    const thumbnailPath = path.join(projectDir, 'thumbnail.png')
    const firstSceneImage = projectScenes[0].imageUrl
    
    if (firstSceneImage.startsWith('data:')) {
      const base64Data = firstSceneImage.split(',')[1]
      await fs.writeFile(thumbnailPath, base64Data, 'base64')
    } else if (firstSceneImage.startsWith('./images/')) {
      // 如果是相对路径，复制文件
      const sourcePath = path.join(projectDir, firstSceneImage)
      try {
        await fs.copyFile(sourcePath, thumbnailPath)
      } catch (error) {
        console.warn('Failed to create thumbnail:', error)
      }
    }
  }
  
  return {
    projectDir,
    savedScenes: projectScenes.length,
    savedImages: projectScenes.reduce((count, scene) => {
      return count + 1 + (scene.variations?.length || 0)
    }, 0)
  }
}

// POST /api/projects/[id]/save - 保存项目完整数据
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const projectId = params.id
    
    // 读取项目数据
    const projects = await readProjects()
    const project = projects.find(p => p.id === projectId)
    
    if (!project) {
      return NextResponse.json({
        success: false,
        error: 'Project not found'
      }, { status: 404 })
    }
    
    // 读取场景数据
    const allScenes = await readScenes()
    
    // 保存项目到文件夹
    const saveResult = await saveProjectToFolder(project, allScenes)
    
    // 更新项目状态为已保存
    const projectIndex = projects.findIndex(p => p.id === projectId)
    if (projectIndex !== -1) {
      projects[projectIndex].status = 'completed'
      projects[projectIndex].lastEdited = new Date()
      projects[projectIndex].thumbnail = `./projects/${projectId}/thumbnail.png`
      await writeProjects(projects)
    }
    
    return NextResponse.json({
      success: true,
      data: {
        projectId,
        projectDir: saveResult.projectDir,
        savedScenes: saveResult.savedScenes,
        savedImages: saveResult.savedImages,
        message: 'Project saved successfully'
      }
    })
    
  } catch (error) {
    console.error('Error saving project:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to save project'
    }, { status: 500 })
  }
}
