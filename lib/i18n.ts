export const texts = {
  zh: {
    // 通用
    title: "GeminiStory AI 绘本创作平台",
    subtitle: "用 AI 创造属于你的故事世界",
    loading: "加载中...",
    error: "出错了",
    success: "成功",
    cancel: "取消",
    confirm: "确认",
    save: "保存",
    delete: "删除",
    edit: "编辑",
    back: "返回",
    next: "下一步",
    previous: "上一步",
    
    // 导航
    createStory: "创建新故事",
    myProjects: "我的项目",
    templates: "模板库",
    demo: "观看演示",
    backToLanding: "返回首页",
    
    // 项目相关
    projectTitle: "故事标题",
    pages: "页数",
    style: "风格",
    comic: "漫画",
    watercolor: "水彩",
    realistic: "写实",
    flat: "扁平",
    recentProjects: "最近项目",
    createNew: "创建新项目",
    continueEditing: "继续编辑",
    projectSettings: "项目设置",
    
    // 角色上传
    characterUpload: "角色上传",
    uploadCharacter: "上传角色",
    dragDrop: "拖拽或点击上传角色图片",
    qualityScore: "质量评分",
    goodLighting: "光线和清晰度良好",
    
    // 故事板编辑
    storyboard: "故事板编辑",
    sceneEditor: "场景编辑器",
    scenePrompt: "场景描述",
    styleControls: "风格控制",
    mood: "情绪",
    timeOfDay: "时间",
    characterAction: "角色动作",
    generate: "生成",
    generating: "生成中...",
    generateVariations: "生成变体",
    editImage: "编辑图片",
    
    // 音频相关
    addAudio: "添加配音",
    audioComposer: "音频合成",
    videoComposer: "视频合成",
    
    // 导出相关
    export: "导出",
    exportOptions: "导出选项",
    
    // 状态
    draft: "草稿",
    generating_status: "生成中",
    completed: "已完成",
    
    // 情绪选项
    happy: "😊 开心",
    sad: "😢 悲伤",
    excited: "🤩 兴奋",
    calm: "😌 平静",
    surprised: "😲 惊讶",
    angry: "😠 愤怒",
    
    // 时间选项
    dawn: "🌅 黎明",
    day: "☀️ 白天",
    sunset: "🌇 黄昏",
    night: "🌙 夜晚",
    
    // 动作选项
    standing: "🧍 站立",
    walking: "🚶 行走",
    running: "🏃 奔跑",
    sitting: "🪑 坐着",
    jumping: "🦘 跳跃",
    dancing: "💃 跳舞",
  },
  
  en: {
    // Common
    title: "GeminiStory AI Storybook Platform",
    subtitle: "Create your story world with AI",
    loading: "Loading...",
    error: "Error",
    success: "Success",
    cancel: "Cancel",
    confirm: "Confirm",
    save: "Save",
    delete: "Delete",
    edit: "Edit",
    back: "Back",
    next: "Next",
    previous: "Previous",
    
    // Navigation
    createStory: "Create New Story",
    myProjects: "My Projects",
    templates: "Templates",
    demo: "Watch Demo",
    backToLanding: "Back to Home",
    
    // Project related
    projectTitle: "Story Title",
    pages: "Pages",
    style: "Style",
    comic: "Comic",
    watercolor: "Watercolor",
    realistic: "Realistic",
    flat: "Flat",
    recentProjects: "Recent Projects",
    createNew: "Create New Project",
    continueEditing: "Continue Editing",
    projectSettings: "Project Settings",
    
    // Character upload
    characterUpload: "Character Upload",
    uploadCharacter: "Upload Character",
    dragDrop: "Drag & drop or click to upload character image",
    qualityScore: "Quality Score",
    goodLighting: "Good lighting and clarity",
    
    // Storyboard editing
    storyboard: "Storyboard Editor",
    sceneEditor: "Scene Editor",
    scenePrompt: "Scene Description",
    styleControls: "Style Controls",
    mood: "Mood",
    timeOfDay: "Time of Day",
    characterAction: "Character Action",
    generate: "Generate",
    generating: "Generating...",
    generateVariations: "Generate Variations",
    editImage: "Edit Image",
    
    // Audio related
    addAudio: "Add Audio",
    audioComposer: "Audio Composer",
    videoComposer: "Video Composer",
    
    // Export related
    export: "Export",
    exportOptions: "Export Options",
    
    // Status
    draft: "Draft",
    generating_status: "Generating",
    completed: "Completed",
    
    // Mood options
    happy: "😊 Happy",
    sad: "😢 Sad",
    excited: "🤩 Excited",
    calm: "😌 Calm",
    surprised: "😲 Surprised",
    angry: "😠 Angry",
    
    // Time options
    dawn: "🌅 Dawn",
    day: "☀️ Day",
    sunset: "🌇 Sunset",
    night: "🌙 Night",
    
    // Action options
    standing: "🧍 Standing",
    walking: "🚶 Walking",
    running: "🏃 Running",
    sitting: "🪑 Sitting",
    jumping: "🦘 Jumping",
    dancing: "💃 Dancing",
  }
} as const

export type Language = keyof typeof texts
export type TextKey = keyof typeof texts.zh

export function useTranslation(language: Language) {
  return texts[language]
}