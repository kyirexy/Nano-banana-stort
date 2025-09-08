import { CharacterRole } from './story-templates'

// 角色映射接口
export interface CharacterMapping {
  [placeholder: string]: {
    id: string
    name: string
    description: string
    imageUrl?: string
  }
}

// 替换提示词中的角色占位符
export function replaceCharacterPlaceholders(
  prompt: string, 
  characterMapping: CharacterMapping
): string {
  let result = prompt
  
  // 替换所有角色占位符
  Object.entries(characterMapping).forEach(([placeholder, character]) => {
    const regex = new RegExp(placeholder.replace(/[{}]/g, '\\$&'), 'g')
    result = result.replace(regex, character.name)
  })
  
  return result
}

// 从模板中提取所有角色占位符
export function extractCharacterPlaceholders(prompt: string): string[] {
  const regex = /\{\{([^}]+)\}\}/g
  const placeholders: string[] = []
  let match
  
  while ((match = regex.exec(prompt)) !== null) {
    placeholders.push(match[0])
  }
  
  return [...new Set(placeholders)] // 去重
}

// 验证角色映射是否完整（可选验证）
export function validateCharacterMapping(
  template: any,
  characterMapping: CharacterMapping,
  strict: boolean = false
): { isValid: boolean; missing: string[] } {
  const requiredPlaceholders = new Set<string>()
  
  // 从模板的所有场景中提取占位符
  template.scenes?.forEach((scene: any) => {
    const placeholders = extractCharacterPlaceholders(scene.prompt)
    placeholders.forEach(placeholder => requiredPlaceholders.add(placeholder))
  })
  
  // 检查哪些占位符没有映射
  const missing = Array.from(requiredPlaceholders).filter(
    placeholder => !characterMapping[placeholder]
  )
  
  // 如果strict为false，总是返回valid（可选模式）
  return {
    isValid: strict ? missing.length === 0 : true,
    missing
  }
}

// 生成角色图片提示词
export function generateCharacterPrompt(
  character: CharacterRole,
  style: string = 'comic'
): string {
  const basePrompt = `${character.appearance}，${character.personality}，${character.description}`
  
  const stylePrompts = {
    comic: `漫画风格的${basePrompt}，线条清晰，色彩鲜艳`,
    watercolor: `水彩画风格的${basePrompt}，色彩柔和，笔触自然`,
    realistic: `写实风格的${basePrompt}，细节丰富，光影自然`,
    flat: `扁平化设计风格的${basePrompt}，简洁现代，色彩搭配协调`
  }
  
  return stylePrompts[style as keyof typeof stylePrompts] || basePrompt
}

// 创建角色映射
export function createCharacterMapping(
  template: any,
  selectedCharacters: any[]
): CharacterMapping {
  const mapping: CharacterMapping = {}
  
  // 为模板中的每个必需角色创建映射
  template.requiredCharacters?.forEach((requiredChar: CharacterRole) => {
    const selectedChar = selectedCharacters.find(
      char => char.roleId === requiredChar.id
    )
    
    if (selectedChar) {
      mapping[requiredChar.placeholder] = {
        id: selectedChar.id,
        name: selectedChar.name,
        description: selectedChar.description,
        imageUrl: selectedChar.originalImage
      }
    }
  })
  
  return mapping
}
