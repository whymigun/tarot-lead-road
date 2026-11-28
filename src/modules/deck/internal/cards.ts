import type { Card, Suit } from '../index'

interface MajorEntry {
  nameZh: string
  nameEn: string
  upright: string[]
  reversed: string[]
}

const MAJORS: MajorEntry[] = [
  { nameZh: '愚者', nameEn: 'The Fool', upright: ['新的开始', '冒险', '纯真', '自发性'], reversed: ['鲁莽', '停滞', '逃避'] },
  { nameZh: '魔术师', nameEn: 'The Magician', upright: ['行动力', '创造力', '资源整合', '自信'], reversed: ['操控', '才华滥用', '犹豫'] },
  { nameZh: '女祭司', nameEn: 'The High Priestess', upright: ['直觉', '内在智慧', '静观', '秘密'], reversed: ['忽视直觉', '信息封闭', '浮躁'] },
  { nameZh: '皇后', nameEn: 'The Empress', upright: ['丰盛', '滋养', '创造力', '母性'], reversed: ['依赖', '过度付出', '停滞'] },
  { nameZh: '皇帝', nameEn: 'The Emperor', upright: ['秩序', '权威', '掌控', '责任'], reversed: ['僵化', '专制', '失控'] },
  { nameZh: '教皇', nameEn: 'The Hierophant', upright: ['传统', '指引', '学习', '信念'], reversed: ['教条', '叛逆', '形式主义'] },
  { nameZh: '恋人', nameEn: 'The Lovers', upright: ['结合', '选择', '价值观一致', '吸引'], reversed: ['失衡', '诱惑', '价值冲突'] },
  { nameZh: '战车', nameEn: 'The Chariot', upright: ['意志', '推进', '胜利', '自律'], reversed: ['方向迷失', '冲动', '受阻'] },
  { nameZh: '力量', nameEn: 'Strength', upright: ['温柔的坚定', '勇气', '耐心', '内在力量'], reversed: ['自我怀疑', '压抑', '失去耐心'] },
  { nameZh: '隐士', nameEn: 'The Hermit', upright: ['独处', '反思', '寻找答案', '内省'], reversed: ['孤立', '逃避', '拒绝指引'] },
  { nameZh: '命运之轮', nameEn: 'Wheel of Fortune', upright: ['转机', '循环', '时机', '变化'], reversed: ['逆转', '失控感', '错失时机'] },
  { nameZh: '正义', nameEn: 'Justice', upright: ['公正', '平衡', '因果', '理性决断'], reversed: ['偏颇', '逃避责任', '失衡'] },
  { nameZh: '倒吊人', nameEn: 'The Hanged Man', upright: ['换位视角', '暂停', '臣服', '新领悟'], reversed: ['无谓牺牲', '拖延', '固执'] },
  { nameZh: '死神', nameEn: 'Death', upright: ['结束与转化', '告别', '重生'], reversed: ['抗拒改变', '停滞', '拖泥带水'] },
  { nameZh: '节制', nameEn: 'Temperance', upright: ['平衡', '调和', '耐心', '疗愈'], reversed: ['失调', '过度', '急躁'] },
  { nameZh: '恶魔', nameEn: 'The Devil', upright: ['欲望', '束缚', '执念', '阴影'], reversed: ['挣脱', '觉醒', '松绑'] },
  { nameZh: '高塔', nameEn: 'The Tower', upright: ['突变', '崩塌', '真相揭露', '重建'], reversed: ['延缓的危机', '恐惧改变', '余震'] },
  { nameZh: '星星', nameEn: 'The Star', upright: ['希望', '疗愈', '灵感', '信念'], reversed: ['失望', '信心不足', '迷失方向'] },
  { nameZh: '月亮', nameEn: 'The Moon', upright: ['潜意识', '不确定', '幻象', '直觉'], reversed: ['迷雾散去', '真相浮现', '焦虑'] },
  { nameZh: '太阳', nameEn: 'The Sun', upright: ['成功', '喜悦', '清晰', '生命力'], reversed: ['短暂阴云', '过度乐观', '延迟的喜悦'] },
  { nameZh: '审判', nameEn: 'Judgement', upright: ['觉醒', '召唤', '复盘', '重生'], reversed: ['自我批判', '逃避召唤', '犹豫'] },
  { nameZh: '世界', nameEn: 'The World', upright: ['完成', '圆满', '整合', '新阶段'], reversed: ['差最后一步', '未竟', '拖延收尾'] },
]

const RANK_ZH = ['王牌', '二', '三', '四', '五', '六', '七', '八', '九', '十', '侍从', '骑士', '王后', '国王']
const RANK_EN = ['Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Page', 'Knight', 'Queen', 'King']

interface RankKeywords {
  upright: string[]
  reversed: string[]
}

interface SuitEntry {
  suit: Suit
  zh: string
  en: string
  ranks: RankKeywords[]
}

const SUITS: SuitEntry[] = [
  {
    suit: 'wands',
    zh: '权杖',
    en: 'Wands',
    ranks: [
      { upright: ['灵感', '行动开端', '热情'], reversed: ['计划受阻', '缺乏动力', '拖延'] },
      { upright: ['规划', '选择方向', '远见'], reversed: ['犹豫不决', '固守现状', '计划落空'] },
      { upright: ['拓展', '远景', '等待收获'], reversed: ['短视', '延误', '扩张受阻'] },
      { upright: ['庆祝', '稳定', '归属'], reversed: ['过渡期的不安', '庆祝延后', '根基未稳'] },
      { upright: ['竞争', '摩擦', '观点冲突'], reversed: ['化解冲突', '回避争端', '内耗'] },
      { upright: ['胜利', '认可', '进步'], reversed: ['自满', '期待落空', '认可缺失'] },
      { upright: ['坚守立场', '防御', '勇气'], reversed: ['疲于应对', '让步', '压力过大'] },
      { upright: ['快速推进', '消息', '行动加速'], reversed: ['延误', '阻滞', '急躁致乱'] },
      { upright: ['韧性', '接近目标', '警戒'], reversed: ['疲惫', '戒备过度', '功亏一篑'] },
      { upright: ['重担', '责任过载', '坚持到底'], reversed: ['卸下重担', '学会放手', '过劳'] },
      { upright: ['探索', '热忱', '新消息'], reversed: ['三分钟热度', '方向不明', '坏消息'] },
      { upright: ['行动', '冒险', '冲劲'], reversed: ['鲁莽', '急躁', '半途而废'] },
      { upright: ['热情', '自信', '感染力'], reversed: ['嫉妒', '过度主导', '信心不足'] },
      { upright: ['远见', '领导力', '魄力'], reversed: ['专断', '冲动', '好高骛远'] },
    ],
  },
  {
    suit: 'cups',
    zh: '圣杯',
    en: 'Cups',
    ranks: [
      { upright: ['新的情感', '爱意萌发', '直觉'], reversed: ['情感封闭', '空虚', '压抑'] },
      { upright: ['连接', '互相吸引', '和解'], reversed: ['关系失衡', '误解', '疏离'] },
      { upright: ['友谊', '庆祝', '共享喜悦'], reversed: ['社交疲惫', '过度放纵', '小团体摩擦'] },
      { upright: ['倦怠', '错失机会', '冷漠'], reversed: ['重燃兴趣', '接受邀请', '走出停滞'] },
      { upright: ['失落', '遗憾', '聚焦失去'], reversed: ['接受与疗愈', '学会释怀', '向前看'] },
      { upright: ['怀旧', '纯真', '旧缘'], reversed: ['沉溺过去', '童年议题', '需要向前'] },
      { upright: ['选择过多', '幻想', '白日梦'], reversed: ['聚焦现实', '做出选择', '幻灭'] },
      { upright: ['离开', '追寻意义', '放下'], reversed: ['犹豫停留', '害怕改变', '重新投入'] },
      { upright: ['满足', '愿望达成', '享受'], reversed: ['过度享乐', '空虚感', '浅层快乐'] },
      { upright: ['情感圆满', '家庭幸福', '和谐'], reversed: ['关系裂痕', '理想化破灭', '家庭摩擦'] },
      { upright: ['情感讯息', '敏感', '浪漫想象'], reversed: ['情绪化', '逃避现实', '幼稚'] },
      { upright: ['浪漫追求', '跟随心意', '邀请'], reversed: ['情绪化', '空头承诺', '理想主义'] },
      { upright: ['共情', '温柔', '情感成熟'], reversed: ['过度敏感', '情绪操控', '自我忽略'] },
      { upright: ['情感稳定', '包容', '成熟的爱'], reversed: ['情感压抑', '控制欲', '冷漠'] },
    ],
  },
  {
    suit: 'swords',
    zh: '宝剑',
    en: 'Swords',
    ranks: [
      { upright: ['清晰', '真相', '突破性想法'], reversed: ['混乱', '误判', '沟通不畅'] },
      { upright: ['权衡', '暂缓决定', '两难'], reversed: ['逃避选择', '信息过载', '被迫决断'] },
      { upright: ['伤痛', '心碎', '刺痛真相'], reversed: ['疗愈', '释怀', '走出伤痛'] },
      { upright: ['休息', '恢复', '暂停思考'], reversed: ['倦怠未愈', '被迫停摆', '重新出发'] },
      { upright: ['冲突', '胜负', '代价'], reversed: ['和解', '放下争执', '双输反思'] },
      { upright: ['过渡', '离开困境', '前行'], reversed: ['停滞', '难以放下', '旧问题回潮'] },
      { upright: ['策略', '隐情', '独自行动'], reversed: ['真相大白', '坦诚', '计划暴露'] },
      { upright: ['受困感', '自我设限', '无力'], reversed: ['解绑', '新视角', '走出困境'] },
      { upright: ['焦虑', '失眠', '过度担忧'], reversed: ['缓解', '寻求帮助', '恐惧被夸大'] },
      { upright: ['终结', '谷底', '彻底结束'], reversed: ['复原', '最坏已过', '重新开始'] },
      { upright: ['好奇', '学习', '直接表达'], reversed: ['嘴快', '流言', '思虑不周'] },
      { upright: ['果断', '直率', '快速行动'], reversed: ['鲁莽', '咄咄逼人', '冲动发言'] },
      { upright: ['理性', '独立', '洞察'], reversed: ['冷漠', '刻薄', '过度理性'] },
      { upright: ['权威', '逻辑', '公正判断'], reversed: ['严苛', '滥用逻辑', '冷酷'] },
    ],
  },
  {
    suit: 'pentacles',
    zh: '星币',
    en: 'Pentacles',
    ranks: [
      { upright: ['新机会', '物质开端', '种子'], reversed: ['机会流失', '计划搁浅', '财务压力'] },
      { upright: ['平衡', '灵活', '多线并进'], reversed: ['失衡', '分身乏术', '顾此失彼'] },
      { upright: ['协作', '技艺', '初步成果'], reversed: ['配合不佳', '质量欠佳', '缺乏认可'] },
      { upright: ['稳守', '安全感', '掌控资源'], reversed: ['吝啬', '过度紧抓', '放开控制'] },
      { upright: ['匮乏感', '困顿', '被排除'], reversed: ['转机', '获得支持', '走出低谷'] },
      { upright: ['给予与接受', '慷慨', '平衡'], reversed: ['施舍失衡', '人情债', '慷他人之慨'] },
      { upright: ['耐心', '长期投资', '评估'], reversed: ['缺乏耐心', '投入落空', '重新评估'] },
      { upright: ['精进', '专注', '工匠精神'], reversed: ['机械重复', '敷衍', '方向错误'] },
      { upright: ['自给自足', '丰收', '独立'], reversed: ['过度工作', '虚荣', '依赖外物'] },
      { upright: ['富足', '家族', '长期稳定'], reversed: ['家庭财务压力', '传统束缚', '根基动摇'] },
      { upright: ['务实学习', '新计划', '踏实'], reversed: ['拖延', '眼高手低', '计划不落地'] },
      { upright: ['稳健', '可靠', '按部就班'], reversed: ['停滞', '保守', '乏味'] },
      { upright: ['务实', '滋养', '安全感'], reversed: ['过度操劳', '物质焦虑', '忽视自我'] },
      { upright: ['丰盛', '稳健', '资源掌控'], reversed: ['固执', '重物质', '掌控欲'] },
    ],
  },
]

function buildCards(): Card[] {
  const cards: Card[] = MAJORS.map((m, index) => {
    const num = String(index).padStart(2, '0')
    return {
      id: `major-${num}`,
      nameZh: m.nameZh,
      nameEn: m.nameEn,
      arcana: 'major' as const,
      image: `/cards/major-${num}.jpg`,
      uprightKeywords: m.upright,
      reversedKeywords: m.reversed,
    }
  })

  for (const suit of SUITS) {
    suit.ranks.forEach((rank, index) => {
      const num = String(index + 1).padStart(2, '0')
      const id = `${suit.suit}-${num}`
      cards.push({
        id,
        nameZh: `${suit.zh}${RANK_ZH[index]}`,
        nameEn: `${RANK_EN[index]} of ${suit.en}`,
        arcana: 'minor',
        suit: suit.suit,
        image: `/cards/${id}.jpg`,
        uprightKeywords: rank.upright,
        reversedKeywords: rank.reversed,
      })
    })
  }

  return cards
}

export const CARDS: Card[] = buildCards()

export function getAllCards(): Card[] {
  return [...CARDS]
}

export function getCard(id: string): Card | undefined {
  return CARDS.find((card) => card.id === id)
}