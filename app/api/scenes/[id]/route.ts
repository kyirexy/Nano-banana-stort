import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'
import type { Scene } from '@/lib/types'

const DATA_DIR = path.join(process.cwd(), 'data')
const SCENES_FILE = path.join(DATA_DIR, 'scenes.json')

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

// PUT /api/scenes/[id] - 更新场景
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const scenes = await readScenes()
    const sceneIndex = scenes.findIndex(s => s.id === parseInt(params.id))

    if (sceneIndex === -1) {
      return NextResponse.json({
        success: false,
        error: 'Scene not found'
      }, { status: 404 })
    }

    // 更新场景
    scenes[sceneIndex] = {
      ...scenes[sceneIndex],
      ...body
    }

    await writeScenes(scenes)

    return NextResponse.json({
      success: true,
      data: scenes[sceneIndex]
    })
  } catch (error) {
    console.error('Error updating scene:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to update scene'
    }, { status: 500 })
  }
}

// DELETE /api/scenes/[id] - 删除场景
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const scenes = await readScenes()
    const sceneIndex = scenes.findIndex(s => s.id === parseInt(params.id))

    if (sceneIndex === -1) {
      return NextResponse.json({
        success: false,
        error: 'Scene not found'
      }, { status: 404 })
    }

    // 删除场景
    scenes.splice(sceneIndex, 1)
    await writeScenes(scenes)

    return NextResponse.json({
      success: true,
      message: 'Scene deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting scene:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to delete scene'
    }, { status: 500 })
  }
}
