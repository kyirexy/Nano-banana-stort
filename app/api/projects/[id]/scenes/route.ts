import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'
import type { Project, Scene } from '@/lib/types'

const DATA_DIR = path.join(process.cwd(), 'data')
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

// 写入场景数据
async function writeScenes(scenes: Scene[]): Promise<void> {
  await fs.writeFile(SCENES_FILE, JSON.stringify(scenes, null, 2))
}

// GET /api/projects/[id]/scenes - 获取项目的所有场景
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const scenes = await readScenes()
    const projectScenes = scenes.filter(s => s.projectId === params.id)

    return NextResponse.json({
      success: true,
      data: projectScenes
    })
  } catch (error) {
    console.error('Error reading scenes:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to read scenes'
    }, { status: 500 })
  }
}

// POST /api/projects/[id]/scenes - 创建新场景
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { prompt, mood, timeOfDay, action, background } = body

    // 验证项目是否存在
    const projects = await readProjects()
    const project = projects.find(p => p.id === params.id)
    if (!project) {
      return NextResponse.json({
        success: false,
        error: 'Project not found'
      }, { status: 404 })
    }

    const scenes = await readScenes()
    
    // 创建新场景
    const newScene: Scene = {
      id: Date.now(), // 简单的时间戳ID
      projectId: params.id,
      prompt: prompt || '',
      generated: false,
      imageUrl: '',
      mood: mood || 'happy',
      timeOfDay: timeOfDay || 'day',
      action: action || 'standing',
      background: background || '',
      variations: [],
      editHistory: []
    }

    scenes.push(newScene)
    await writeScenes(scenes)

    return NextResponse.json({
      success: true,
      data: newScene
    })
  } catch (error) {
    console.error('Error creating scene:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to create scene'
    }, { status: 500 })
  }
}
