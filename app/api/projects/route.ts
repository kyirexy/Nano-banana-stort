import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'
import type { Project, Scene } from '@/lib/types'
import { storyTemplates } from '@/lib/story-templates'
import { replaceCharacterPlaceholders } from '@/lib/character-utils'

const DATA_DIR = path.join(process.cwd(), 'data')
const PROJECTS_FILE = path.join(DATA_DIR, 'projects.json')
const SCENES_FILE = path.join(DATA_DIR, 'scenes.json')

// 确保数据目录存在
async function ensureDataDir() {
  try {
    await fs.access(DATA_DIR)
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true })
  }
}

// 读取项目数据
async function readProjects(): Promise<Project[]> {
  try {
    await ensureDataDir()
    const data = await fs.readFile(PROJECTS_FILE, 'utf-8')
    return JSON.parse(data)
  } catch {
    return []
  }
}

// 写入项目数据
async function writeProjects(projects: Project[]): Promise<void> {
  await ensureDataDir()
  await fs.writeFile(PROJECTS_FILE, JSON.stringify(projects, null, 2))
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

// 写入场景数据
async function writeScenes(scenes: Scene[]): Promise<void> {
  await ensureDataDir()
  await fs.writeFile(SCENES_FILE, JSON.stringify(scenes, null, 2))
}

// GET /api/projects - 获取所有项目
export async function GET() {
  try {
    const projects = await readProjects()
    return NextResponse.json({
      success: true,
      data: projects
    })
  } catch (error) {
    console.error('Error reading projects:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to read projects'
    }, { status: 500 })
  }
}

// POST /api/projects - 创建新项目
export async function POST(request: NextRequest) {
  try {
    console.log('🎬 Project creation API called')
    
    // 验证请求体
    let body
    try {
      const text = await request.text()
      console.log('📝 Raw request body:', text.substring(0, 200) + '...')
      
      if (!text || text.trim() === '') {
        console.error('❌ Empty request body')
        return NextResponse.json({
          success: false,
          error: 'Empty request body'
        }, { status: 400 })
      }
      
      body = JSON.parse(text)
    } catch (parseError) {
      console.error('❌ JSON parse error:', parseError)
      return NextResponse.json({
        success: false,
        error: 'Invalid JSON in request body'
      }, { status: 400 })
    }
    
    const { title, pages, style, language, characterId, templateId, characterMapping } = body

    console.log('📝 Project creation request:', {
      title,
      pages,
      style,
      language,
      characterId,
      templateId,
      hasCharacterMapping: !!characterMapping
    })

    // 验证必需字段
    if (!title || !pages || !style || !language) {
      console.error('❌ Missing required fields:', { title, pages, style, language })
      return NextResponse.json({
        success: false,
        error: 'Missing required fields: title, pages, style, language'
      }, { status: 400 })
    }

    const projects = await readProjects()
    const scenes = await readScenes()
    
    // 创建新项目
    const newProject: Project = {
      id: `project-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title,
      pages,
      style,
      language,
      character: characterId || null,
      storyVariant: templateId || null,
      createdAt: new Date(),
      lastEdited: new Date(),
      status: 'draft',
      userId: 'anonymous' // MVP版本使用匿名用户
    }

    console.log('💾 Saving project to database...')
    projects.push(newProject)
    await writeProjects(projects)
    console.log('✅ Project saved successfully')

    // 如果选择了模板，创建对应的场景
    if (templateId) {
      console.log('🎭 Creating scenes from template:', templateId)
      console.log('🔍 Available templates:', storyTemplates.map(t => ({ id: t.id, title: t.title })))
      
      const template = storyTemplates.find(t => t.id === templateId)
      if (template) {
        console.log('📖 Found template:', template.title, 'with', template.scenes.length, 'scenes')
        const newScenes: Scene[] = template.scenes.map(templateScene => {
          // 替换角色占位符
          let processedPrompt = templateScene.prompt
          if (characterMapping && Object.keys(characterMapping).length > 0) {
            processedPrompt = replaceCharacterPlaceholders(templateScene.prompt, characterMapping)
            console.log('🔄 Processed prompt:', processedPrompt.substring(0, 50) + '...')
          }
          
          return {
            id: templateScene.id,
            projectId: newProject.id,
            prompt: processedPrompt,
            generated: false,
            imageUrl: '',
            mood: templateScene.mood,
            timeOfDay: templateScene.timeOfDay,
            action: templateScene.action,
            background: templateScene.background,
            variations: [],
            editHistory: []
          }
        })

        console.log('💾 Saving scenes to database...')
        scenes.push(...newScenes)
        await writeScenes(scenes)
        console.log('✅ Scenes saved successfully:', newScenes.length, 'scenes')
      } else {
        console.warn('⚠️ Template not found:', templateId)
      }
    }

    console.log('🎉 Project creation completed successfully:', newProject.id)
    return NextResponse.json({
      success: true,
      data: newProject
    })
  } catch (error) {
    console.error('Error creating project:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to create project'
    }, { status: 500 })
  }
}
