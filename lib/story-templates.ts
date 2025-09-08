// 故事模板类型定义
export interface StoryTemplate {
  id: string
  name: string
  description: string
  pages: number
  style: 'comic' | 'watercolor' | 'realistic' | 'flat'
  language: 'zh' | 'en'
  category: 'adventure' | 'friendship' | 'mystery' | 'fantasy' | 'educational' | 'comedy'
  scenes: StoryScene[]
  characterSuggestions: string[]
  requiredCharacters: CharacterRole[]
  ageGroup: '3-6' | '6-9' | '9-12' | 'all'
  estimatedTime: string
}

export interface CharacterRole {
  id: string
  name: string
  description: string
  gender: 'male' | 'female' | 'neutral'
  age: 'child' | 'adult' | 'elder'
  personality: string
  appearance: string
  placeholder: string // 在模板中使用的占位符，如 {{小红}}
}

export interface StoryScene {
  id: number
  title: string
  description: string
  prompt: string
  mood: 'happy' | 'sad' | 'excited' | 'calm' | 'surprised' | 'angry'
  timeOfDay: 'dawn' | 'day' | 'sunset' | 'night'
  action: 'standing' | 'walking' | 'running' | 'sitting' | 'jumping' | 'dancing'
  background: string
  keyElements: string[]
}

// 故事模板数据
export const storyTemplates: StoryTemplate[] = [
  {
    id: 'adventure-quest',
    name: '冒险寻宝记',
    description: '一个勇敢的小英雄踏上寻找神秘宝藏的冒险之旅，在旅途中遇到各种挑战和有趣的朋友。',
    pages: 5,
    style: 'comic',
    language: 'zh',
    category: 'adventure',
    ageGroup: '6-9',
    estimatedTime: '15-20分钟',
    characterSuggestions: ['勇敢的小男孩', '可爱的小女孩', '小兔子', '小狐狸'],
    requiredCharacters: [
      {
        id: 'hero',
        name: '小英雄',
        description: '勇敢善良的主角，喜欢冒险',
        gender: 'neutral',
        age: 'child',
        personality: '勇敢、善良、好奇',
        appearance: '穿着冒险装备，背着背包',
        placeholder: '{{小英雄}}'
      },
      {
        id: 'friend',
        name: '小兔子',
        description: '会说话的小兔子朋友',
        gender: 'neutral',
        age: 'child',
        personality: '友好、聪明、忠诚',
        appearance: '毛茸茸的小兔子，大眼睛',
        placeholder: '{{小兔子}}'
      }
    ],
    scenes: [
      {
        id: 1,
        title: '开始冒险',
        description: '主角收到神秘地图，决定踏上寻宝之旅',
        prompt: '{{小英雄}}站在家门口，手中拿着一张古老的藏宝图，眼中闪烁着兴奋的光芒，准备开始一场伟大的冒险',
        mood: 'excited',
        timeOfDay: 'day',
        action: 'standing',
        background: '温馨的家门口，阳光明媚',
        keyElements: ['藏宝图', '背包', '冒险装备', '阳光']
      },
      {
        id: 2,
        title: '森林迷路',
        description: '在茂密的森林中迷路，遇到困难',
        prompt: '{{小英雄}}在茂密的森林中迷路了，周围是高大的树木和神秘的阴影，看起来有些害怕但依然勇敢',
        mood: 'surprised',
        timeOfDay: 'day',
        action: 'walking',
        background: '茂密的森林，阳光透过树叶洒下',
        keyElements: ['高大树木', '神秘阴影', '森林小径', '阳光斑驳']
      },
      {
        id: 3,
        title: '遇到朋友',
        description: '遇到一只会说话的小动物，成为朋友',
        prompt: '{{小英雄}}遇到了{{小兔子}}，{{小兔子}}正在吃胡萝卜，它们很快成为了好朋友',
        mood: 'happy',
        timeOfDay: 'day',
        action: 'sitting',
        background: '森林中的小空地，有野花和蘑菇',
        keyElements: ['小兔子', '胡萝卜', '野花', '蘑菇', '友谊']
      },
      {
        id: 4,
        title: '发现宝藏',
        description: '在朋友的帮助下找到了神秘的宝藏',
        prompt: '{{小英雄}}和{{小兔子}}一起找到了闪闪发光的宝藏箱，里面装满了金币和宝石，他们非常开心',
        mood: 'excited',
        timeOfDay: 'sunset',
        action: 'jumping',
        background: '山洞深处，夕阳的余晖照进来',
        keyElements: ['宝藏箱', '金币', '宝石', '山洞', '夕阳']
      },
      {
        id: 5,
        title: '安全回家',
        description: '带着宝藏和友谊安全回到家中',
        prompt: '{{小英雄}}和{{小兔子}}一起回到家中，分享他们的冒险故事，家人为他们感到骄傲',
        mood: 'happy',
        timeOfDay: 'night',
        action: 'standing',
        background: '温馨的家中，温暖的灯光',
        keyElements: ['家', '家人', '温暖灯光', '友谊', '故事分享']
      }
    ]
  },
  {
    id: 'friendship-garden',
    name: '友谊花园',
    description: '两个性格不同的小朋友在花园里相遇，通过一起照顾植物学会了友谊的真谛。',
    pages: 4,
    style: 'watercolor',
    language: 'zh',
    category: 'friendship',
    ageGroup: '3-6',
    estimatedTime: '10-15分钟',
    characterSuggestions: ['活泼的小女孩', '安静的小男孩', '小蝴蝶', '小蜜蜂'],
    requiredCharacters: [
      {
        id: 'girl',
        name: '小红',
        description: '活泼开朗的小女孩，喜欢花朵',
        gender: 'female',
        age: 'child',
        personality: '活泼、开朗、热情',
        appearance: '穿着粉色裙子，扎着马尾辫',
        placeholder: '{{小红}}'
      },
      {
        id: 'boy',
        name: '小亮',
        description: '安静内向的小男孩，喜欢观察',
        gender: 'male',
        age: 'child',
        personality: '安静、细心、善良',
        appearance: '穿着蓝色衣服，戴着眼镜',
        placeholder: '{{小亮}}'
      }
    ],
    scenes: [
      {
        id: 1,
        title: '花园相遇',
        description: '两个小朋友在美丽的花园里第一次相遇',
        prompt: '{{小红}}和{{小亮}}在满是鲜花的花园里相遇，周围有蝴蝶在飞舞',
        mood: 'happy',
        timeOfDay: 'day',
        action: 'standing',
        background: '色彩斑斓的花园，阳光明媚',
        keyElements: ['各种鲜花', '蝴蝶', '阳光', '花园小径']
      },
      {
        id: 2,
        title: '一起种花',
        description: '他们决定一起种一株特别的花',
        prompt: '{{小红}}和{{小亮}}蹲在花园里，一起小心翼翼地种下一颗种子，脸上带着专注和期待的表情',
        mood: 'calm',
        timeOfDay: 'day',
        action: 'sitting',
        background: '花园的土壤区域，有各种园艺工具',
        keyElements: ['种子', '土壤', '小铲子', '浇水壶', '专注的表情']
      },
      {
        id: 3,
        title: '耐心等待',
        description: '他们每天都会来看花，学会了耐心',
        prompt: '{{小红}}和{{小亮}}每天都会来到花园，蹲在花盆旁边观察，虽然花还没有长出来，但他们依然很开心',
        mood: 'calm',
        timeOfDay: 'day',
        action: 'sitting',
        background: '花园中的花盆区域，有晨露',
        keyElements: ['花盆', '晨露', '观察', '耐心', '日常']
      },
      {
        id: 4,
        title: '友谊之花',
        description: '花朵终于开放，他们的友谊也像花一样美丽',
        prompt: '美丽的花朵终于开放了，{{小红}}和{{小亮}}手拉手站在花前，脸上洋溢着幸福的笑容，他们的友谊也像这朵花一样美丽',
        mood: 'happy',
        timeOfDay: 'sunset',
        action: 'standing',
        background: '夕阳下的花园，花朵在微风中摇摆',
        keyElements: ['盛开的花朵', '手拉手', '幸福笑容', '夕阳', '友谊']
      }
    ]
  },
  {
    id: 'mystery-detective',
    name: '小侦探破案记',
    description: '一个小侦探接到神秘案件，通过观察和推理最终破解了谜题。',
    pages: 6,
    style: 'comic',
    language: 'zh',
    category: 'mystery',
    ageGroup: '9-12',
    estimatedTime: '20-25分钟',
    characterSuggestions: ['聪明的小侦探', '神秘的小猫', '邻居老爷爷', '邮递员'],
    requiredCharacters: [
      {
        id: 'detective',
        name: '小侦探',
        description: '聪明机智的小侦探，喜欢推理',
        gender: 'neutral',
        age: 'child',
        personality: '聪明、细心、勇敢',
        appearance: '戴着放大镜，穿着侦探服装',
        placeholder: '{{小侦探}}'
      },
      {
        id: 'cat',
        name: '神秘猫',
        description: '神秘的小猫，提供线索',
        gender: 'neutral',
        age: 'child',
        personality: '神秘、聪明、友好',
        appearance: '黑色的小猫，眼睛闪闪发光',
        placeholder: '{{神秘猫}}'
      }
    ],
    scenes: [
      {
        id: 1,
        title: '神秘案件',
        description: '小侦探收到一个神秘案件，需要调查',
        prompt: '{{小侦探}}坐在书桌前，面前放着一封神秘的信件，他戴着放大镜，表情严肃而专注',
        mood: 'calm',
        timeOfDay: 'day',
        action: 'sitting',
        background: '侦探的书房，有各种调查工具',
        keyElements: ['神秘信件', '放大镜', '笔记本', '侦探帽', '专注表情']
      },
      {
        id: 2,
        title: '现场调查',
        description: '来到案发现场，开始收集线索',
        prompt: '{{小侦探}}来到案发现场，仔细观察周围的环境，寻找可能的线索，周围有一些奇怪的痕迹',
        mood: 'calm',
        timeOfDay: 'day',
        action: 'standing',
        background: '案发现场，有各种可疑的物品',
        keyElements: ['现场痕迹', '可疑物品', '观察', '线索', '调查工具']
      },
      {
        id: 3,
        title: '询问证人',
        description: '询问相关证人，了解更多信息',
        prompt: '{{小侦探}}正在询问一位证人，认真记录着每一个细节，证人看起来很紧张',
        mood: 'calm',
        timeOfDay: 'day',
        action: 'standing',
        background: '证人所在的地方，有记录本',
        keyElements: ['证人', '记录本', '询问', '细节', '紧张表情']
      },
      {
        id: 4,
        title: '发现线索',
        description: '在调查过程中发现了重要线索',
        prompt: '{{小侦探}}突然发现了重要的线索，眼睛亮了起来，脸上露出兴奋的表情，{{神秘猫}}在旁边观察',
        mood: 'excited',
        timeOfDay: 'day',
        action: 'standing',
        background: '发现线索的地方，有重要证据',
        keyElements: ['重要线索', '兴奋表情', '证据', '发现', '突破', '神秘猫']
      },
      {
        id: 5,
        title: '推理过程',
        description: '通过逻辑推理，逐渐接近真相',
        prompt: '{{小侦探}}坐在桌前，面前摆着各种线索，正在认真思考，试图找出真相，{{神秘猫}}在一旁陪伴',
        mood: 'calm',
        timeOfDay: 'night',
        action: 'sitting',
        background: '夜晚的书房，台灯照亮桌面',
        keyElements: ['各种线索', '思考', '推理', '台灯', '夜晚', '神秘猫']
      },
      {
        id: 6,
        title: '真相大白',
        description: '最终破解了谜题，真相大白',
        prompt: '{{小侦探}}终于找到了真相，脸上露出满意的笑容，案件成功破解，{{神秘猫}}也露出了满意的表情',
        mood: 'happy',
        timeOfDay: 'day',
        action: 'standing',
        background: '明亮的房间，真相揭示',
        keyElements: ['真相', '满意笑容', '成功', '破解', '正义', '神秘猫']
      }
    ]
  },
  {
    id: 'magical-forest',
    name: '魔法森林奇遇',
    description: '一个小女孩在魔法森林中遇到了各种神奇的生物，学会了勇敢和善良。',
    pages: 5,
    style: 'fantasy',
    language: 'zh',
    category: 'fantasy',
    ageGroup: '6-9',
    estimatedTime: '15-20分钟',
    characterSuggestions: ['勇敢的小女孩', '会说话的树', '小精灵', '魔法猫', '小独角兽', '彩虹蝴蝶', '魔法花朵'],
    scenes: [
      {
        id: 1,
        title: '进入魔法森林',
        description: '小女孩意外进入了神秘的魔法森林',
        prompt: '一个小女孩站在魔法森林的入口，周围是发光的蘑菇和会说话的树，她既害怕又好奇',
        mood: 'surprised',
        timeOfDay: 'day',
        action: 'standing',
        background: '神秘的魔法森林，有发光植物',
        keyElements: ['发光蘑菇', '会说话的树', '魔法光芒', '森林入口', '神秘氛围']
      },
      {
        id: 2,
        title: '遇到小精灵',
        description: '在森林中遇到了友好的小精灵',
        prompt: '小女孩遇到了一个可爱的小精灵，小精灵正在花朵上跳舞，它们很快成为了朋友',
        mood: 'happy',
        timeOfDay: 'day',
        action: 'dancing',
        background: '森林中的花草地，有魔法光芒',
        keyElements: ['小精灵', '花朵', '跳舞', '魔法光芒', '友谊']
      },
      {
        id: 3,
        title: '帮助受伤的动物',
        description: '发现一只受伤的小动物，决定帮助它',
        prompt: '小女孩发现了一只受伤的小兔子，她温柔地照顾它，小精灵也在旁边帮忙',
        mood: 'calm',
        timeOfDay: 'day',
        action: 'sitting',
        background: '森林中的小空地，有治疗用品',
        keyElements: ['受伤的小兔子', '温柔照顾', '治疗用品', '小精灵帮助', '善良']
      },
      {
        id: 4,
        title: '面对挑战',
        description: '在帮助朋友的过程中遇到了困难',
        prompt: '小女孩和小精灵遇到了森林中的困难，但他们勇敢地面对，互相支持',
        mood: 'calm',
        timeOfDay: 'sunset',
        action: 'standing',
        background: '夕阳下的森林，有挑战的障碍',
        keyElements: ['困难挑战', '勇敢面对', '互相支持', '夕阳', '团队合作']
      },
      {
        id: 5,
        title: '魔法友谊',
        description: '通过善良和勇敢，获得了真正的友谊',
        prompt: '小女孩和小精灵手拉手站在魔法森林中，周围是美丽的魔法光芒，他们的友谊创造了奇迹',
        mood: 'happy',
        timeOfDay: 'night',
        action: 'standing',
        background: '夜晚的魔法森林，星光闪烁',
        keyElements: ['手拉手', '魔法光芒', '星光', '友谊奇迹', '美丽夜晚']
      }
    ]
  },
  {
    id: 'learning-adventure',
    name: '数字王国历险记',
    description: '一个小朋友在数字王国中学习数学，通过有趣的冒险掌握了数字的奥秘。',
    pages: 4,
    style: 'flat',
    language: 'zh',
    category: 'educational',
    ageGroup: '3-6',
    estimatedTime: '10-15分钟',
    characterSuggestions: ['好奇的小朋友', '数字1', '数字2', '数字3', '数学老师'],
    scenes: [
      {
        id: 1,
        title: '进入数字王国',
        description: '小朋友通过魔法门进入了数字王国',
        prompt: '一个小朋友站在数字王国的入口，面前是巨大的数字门，周围有各种数字在飞舞',
        mood: 'excited',
        timeOfDay: 'day',
        action: 'standing',
        background: '数字王国的入口，有魔法光芒',
        keyElements: ['数字门', '飞舞的数字', '魔法光芒', '王国入口', '好奇表情']
      },
      {
        id: 2,
        title: '认识数字朋友',
        description: '在王国中认识了各种数字朋友',
        prompt: '小朋友和数字1、2、3成为了朋友，它们正在一起玩耍，学习数字的概念',
        mood: 'happy',
        timeOfDay: 'day',
        action: 'playing',
        background: '数字王国的花园，有数字形状的植物',
        keyElements: ['数字1、2、3', '朋友', '玩耍', '学习', '数字概念']
      },
      {
        id: 3,
        title: '数字游戏',
        description: '通过有趣的游戏学习数字运算',
        prompt: '小朋友和数字朋友们一起玩数字游戏，通过游戏学习加法和减法',
        mood: 'happy',
        timeOfDay: 'day',
        action: 'playing',
        background: '数字王国的游戏区域，有各种数字道具',
        keyElements: ['数字游戏', '加法', '减法', '游戏道具', '学习乐趣']
      },
      {
        id: 4,
        title: '成为数字大师',
        description: '掌握了数字的奥秘，成为数字大师',
        prompt: '小朋友站在数字王国的中心，周围是各种数字在庆祝，他成为了数字大师',
        mood: 'happy',
        timeOfDay: 'day',
        action: 'standing',
        background: '数字王国的中心广场，有庆祝装饰',
        keyElements: ['数字大师', '庆祝', '中心广场', '成就', '掌握数字']
      }
    ]
  },
  {
    id: 'funny-circus',
    name: '马戏团大冒险',
    description: '一个小丑在马戏团中遇到了各种有趣的事情，给大家带来了欢乐。',
    pages: 4,
    style: 'comic',
    language: 'zh',
    category: 'comedy',
    ageGroup: 'all',
    estimatedTime: '10-15分钟',
    characterSuggestions: ['搞笑的小丑', '会表演的熊', '杂技演员', '观众'],
    scenes: [
      {
        id: 1,
        title: '马戏团表演',
        description: '小丑在马戏团中开始表演',
        prompt: '一个搞笑的小丑站在马戏团的舞台上，周围是观众，他正在表演滑稽的动作',
        mood: 'happy',
        timeOfDay: 'night',
        action: 'dancing',
        background: '马戏团帐篷内，有彩灯和观众',
        keyElements: ['马戏团舞台', '观众', '彩灯', '滑稽动作', '表演']
      },
      {
        id: 2,
        title: '意外发生',
        description: '表演中发生了意外，但小丑很机智',
        prompt: '小丑的表演出现了意外，但他机智地化解了尴尬，观众们笑得更开心了',
        mood: 'happy',
        timeOfDay: 'night',
        action: 'standing',
        background: '马戏团舞台，有意外道具',
        keyElements: ['意外', '机智化解', '观众笑声', '舞台道具', '幽默']
      },
      {
        id: 3,
        title: '团队合作',
        description: '小丑和其他演员一起合作表演',
        prompt: '小丑和其他马戏团演员一起合作，表演精彩的节目，观众们非常兴奋',
        mood: 'excited',
        timeOfDay: 'night',
        action: 'jumping',
        background: '马戏团舞台，有多个演员',
        keyElements: ['团队合作', '多个演员', '精彩节目', '观众兴奋', '合作表演']
      },
      {
        id: 4,
        title: '完美谢幕',
        description: '表演结束，观众们非常满意',
        prompt: '小丑和所有演员一起谢幕，观众们起立鼓掌，表演非常成功',
        mood: 'happy',
        timeOfDay: 'night',
        action: 'standing',
        background: '马戏团舞台，观众起立鼓掌',
        keyElements: ['谢幕', '起立鼓掌', '成功表演', '满意观众', '完美结束']
      }
    ]
  },
  {
    id: 'cute-pets-adventure',
    name: '萌宠大冒险',
    description: '一群可爱的小宠物们一起踏上寻找家园的冒险之旅，在旅途中学会了友谊和团结。',
    pages: 4,
    style: 'comic',
    language: 'zh',
    category: 'adventure',
    ageGroup: '3-6',
    estimatedTime: '10-15分钟',
    characterSuggestions: ['小猫咪', '小狗狗', '小兔子', '小仓鼠', '小鸭子', '小松鼠', '小刺猬', '小企鹅'],
    requiredCharacters: [
      {
        id: 'kitten',
        name: '小橘猫',
        description: '活泼可爱的小橘猫',
        gender: 'neutral',
        age: 'child',
        personality: '活泼、好奇、勇敢',
        appearance: '橘色的小猫咪，大眼睛，毛茸茸的',
        placeholder: '{{小橘猫}}'
      },
      {
        id: 'puppy',
        name: '小柴犬',
        description: '忠诚友好的小柴犬',
        gender: 'neutral',
        age: 'child',
        personality: '忠诚、友好、聪明',
        appearance: '棕色的小柴犬，圆眼睛，短腿',
        placeholder: '{{小柴犬}}'
      }
    ],
    scenes: [
      {
        id: 1,
        title: '相遇',
        description: '小橘猫和小柴犬在公园里相遇',
        prompt: '{{小橘猫}}和{{小柴犬}}在美丽的公园里相遇，它们互相好奇地看着对方',
        mood: 'curious',
        timeOfDay: 'day',
        action: 'standing',
        background: '美丽的公园，有花朵和草地',
        keyElements: ['公园', '花朵', '草地', '好奇', '相遇']
      },
      {
        id: 2,
        title: '成为朋友',
        description: '它们很快成为了好朋友',
        prompt: '{{小橘猫}}和{{小柴犬}}一起玩耍，它们成为了最好的朋友',
        mood: 'happy',
        timeOfDay: 'day',
        action: 'playing',
        background: '公园的游乐区',
        keyElements: ['玩耍', '友谊', '快乐', '游乐区']
      },
      {
        id: 3,
        title: '遇到困难',
        description: '在冒险中遇到了困难',
        prompt: '{{小橘猫}}和{{小柴犬}}在冒险中遇到了困难，但它们互相帮助',
        mood: 'determined',
        timeOfDay: 'day',
        action: 'helping',
        background: '森林小径',
        keyElements: ['困难', '帮助', '团结', '森林']
      },
      {
        id: 4,
        title: '找到家园',
        description: '最终找到了温暖的家园',
        prompt: '{{小橘猫}}和{{小柴犬}}找到了温暖的家园，它们幸福地生活在一起',
        mood: 'happy',
        timeOfDay: 'sunset',
        action: 'resting',
        background: '温馨的小屋，夕阳西下',
        keyElements: ['家园', '幸福', '夕阳', '温馨']
      }
    ]
  },
  {
    id: 'fairy-tale-castle',
    name: '童话城堡奇遇',
    description: '一个小公主在童话城堡中遇到了各种神奇的朋友，学会了分享和爱心。',
    pages: 5,
    style: 'watercolor',
    language: 'zh',
    category: 'fantasy',
    ageGroup: '6-9',
    estimatedTime: '15-20分钟',
    characterSuggestions: ['小公主', '魔法龙', '会说话的玫瑰', '小精灵', '小独角兽', '魔法蝴蝶', '会飞的鱼', '彩虹鸟'],
    requiredCharacters: [
      {
        id: 'princess',
        name: '小公主',
        description: '善良美丽的小公主',
        gender: 'female',
        age: 'child',
        personality: '善良、美丽、勇敢',
        appearance: '穿着粉色公主裙，戴着小王冠，长发飘飘',
        placeholder: '{{小公主}}'
      },
      {
        id: 'dragon',
        name: '小魔法龙',
        description: '友善的小魔法龙',
        gender: 'neutral',
        age: 'child',
        personality: '友善、聪明、可爱',
        appearance: '绿色的小龙，大眼睛，会喷彩色烟雾',
        placeholder: '{{小魔法龙}}'
      }
    ],
    scenes: [
      {
        id: 1,
        title: '城堡花园',
        description: '小公主在城堡花园中玩耍',
        prompt: '{{小公主}}在美丽的城堡花园中玩耍，周围有各种神奇的花朵',
        mood: 'happy',
        timeOfDay: 'day',
        action: 'playing',
        background: '美丽的城堡花园，有魔法花朵',
        keyElements: ['城堡', '花园', '魔法花朵', '玩耍']
      },
      {
        id: 2,
        title: '遇到魔法龙',
        description: '在花园中遇到了小魔法龙',
        prompt: '{{小公主}}遇到了{{小魔法龙}}，它们很快成为了朋友',
        mood: 'surprised',
        timeOfDay: 'day',
        action: 'meeting',
        background: '花园的魔法角落',
        keyElements: ['魔法龙', '友谊', '魔法', '惊喜']
      },
      {
        id: 3,
        title: '一起冒险',
        description: '小公主和小龙一起在城堡中冒险',
        prompt: '{{小公主}}和{{小魔法龙}}一起在城堡中探险，发现了许多神奇的秘密',
        mood: 'excited',
        timeOfDay: 'day',
        action: 'exploring',
        background: '神秘的城堡内部',
        keyElements: ['冒险', '探索', '秘密', '城堡']
      },
      {
        id: 4,
        title: '帮助朋友',
        description: '它们帮助城堡中的其他朋友',
        prompt: '{{小公主}}和{{小魔法龙}}帮助城堡中遇到困难的朋友们',
        mood: 'helpful',
        timeOfDay: 'day',
        action: 'helping',
        background: '城堡的各个房间',
        keyElements: ['帮助', '朋友', '善良', '团结']
      },
      {
        id: 5,
        title: '快乐结局',
        description: '所有朋友都快乐地生活在一起',
        prompt: '{{小公主}}和{{小魔法龙}}以及所有朋友们快乐地生活在童话城堡中',
        mood: 'happy',
        timeOfDay: 'sunset',
        action: 'celebrating',
        background: '城堡的阳台，夕阳西下',
        keyElements: ['快乐', '友谊', '夕阳', '庆祝']
      }
    ]
  },
  {
    id: 'space-adventure',
    name: '太空小英雄',
    description: '一个小宇航员和他的机器人朋友在太空中探险，发现了新的星球和友好的外星朋友。',
    pages: 6,
    style: 'comic',
    language: 'zh',
    category: 'adventure',
    ageGroup: '6-9',
    estimatedTime: '20-25分钟',
    characterSuggestions: ['小宇航员', '机器人朋友', '外星人', '太空猫', '小火箭', '星星精灵', '月亮兔', '彩虹星球'],
    requiredCharacters: [
      {
        id: 'astronaut',
        name: '小宇航员',
        description: '勇敢的小宇航员',
        gender: 'neutral',
        age: 'child',
        personality: '勇敢、好奇、聪明',
        appearance: '穿着白色宇航服，戴着透明头盔，背着氧气包',
        placeholder: '{{小宇航员}}'
      },
      {
        id: 'robot',
        name: '小机器人',
        description: '忠诚的机器人朋友',
        gender: 'neutral',
        age: 'child',
        personality: '忠诚、聪明、友善',
        appearance: '银色的小机器人，大眼睛，会发光',
        placeholder: '{{小机器人}}'
      }
    ],
    scenes: [
      {
        id: 1,
        title: '太空出发',
        description: '小宇航员和机器人准备出发',
        prompt: '{{小宇航员}}和{{小机器人}}在太空飞船中准备出发，前往未知的星球',
        mood: 'excited',
        timeOfDay: 'day',
        action: 'preparing',
        background: '太空飞船内部，有各种控制面板',
        keyElements: ['太空飞船', '控制面板', '准备', '出发']
      },
      {
        id: 2,
        title: '发现新星球',
        description: '在太空中发现了美丽的新星球',
        prompt: '{{小宇航员}}和{{小机器人}}在太空中发现了美丽的新星球，星球上有奇异的植物',
        mood: 'amazed',
        timeOfDay: 'day',
        action: 'observing',
        background: '太空中的美丽星球，有奇异植物',
        keyElements: ['新星球', '奇异植物', '美丽', '发现']
      },
      {
        id: 3,
        title: '遇到外星朋友',
        description: '在新星球上遇到了友好的外星人',
        prompt: '{{小宇航员}}和{{小机器人}}在新星球上遇到了友好的外星朋友',
        mood: 'friendly',
        timeOfDay: 'day',
        action: 'meeting',
        background: '新星球的表面，有外星建筑',
        keyElements: ['外星人', '友好', '新星球', '建筑']
      },
      {
        id: 4,
        title: '一起探索',
        description: '和外星朋友一起探索星球',
        prompt: '{{小宇航员}}、{{小机器人}}和外星朋友一起探索这个神奇的星球',
        mood: 'curious',
        timeOfDay: 'day',
        action: 'exploring',
        background: '星球上的奇异景观',
        keyElements: ['探索', '神奇', '景观', '友谊']
      },
      {
        id: 5,
        title: '学习新知识',
        description: '从外星朋友那里学到了新知识',
        prompt: '{{小宇航员}}和{{小机器人}}从外星朋友那里学到了很多新知识',
        mood: 'learning',
        timeOfDay: 'day',
        action: 'learning',
        background: '外星人的知识中心',
        keyElements: ['学习', '知识', '外星科技', '成长']
      },
      {
        id: 6,
        title: '告别回家',
        description: '告别外星朋友，准备回家',
        prompt: '{{小宇航员}}和{{小机器人}}告别外星朋友，准备回到地球，带着美好的回忆',
        mood: 'bittersweet',
        timeOfDay: 'night',
        action: 'leaving',
        background: '太空中的地球，星光闪烁',
        keyElements: ['告别', '地球', '回忆', '星光']
      }
    ]
  }
]

// 根据分类获取模板
export function getTemplatesByCategory(category: string): StoryTemplate[] {
  return storyTemplates.filter(template => template.category === category)
}

// 根据年龄组获取模板
export function getTemplatesByAgeGroup(ageGroup: string): StoryTemplate[] {
  return storyTemplates.filter(template => template.ageGroup === ageGroup || template.ageGroup === 'all')
}

// 根据页数获取模板
export function getTemplatesByPages(pages: number): StoryTemplate[] {
  return storyTemplates.filter(template => template.pages === pages)
}

// 获取所有分类
export function getCategories(): string[] {
  return [...new Set(storyTemplates.map(template => template.category))]
}

// 获取所有年龄组
export function getAgeGroups(): string[] {
  return [...new Set(storyTemplates.map(template => template.ageGroup))]
}
