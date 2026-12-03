/* ============================================================
 * 重生之魏玛共和国 — 核心数据
 * 七个维度 / 二十一道情境题 / 九个历史政治派系
 * 所有分值统一为 0-100，100 代表该维度的"高端"一极。
 * ============================================================ */

const DIMENSIONS = [
  { key: 'liberty',    short: '自由', low: '权威秩序', high: '个人自由', desc: '秩序与个人自由之间，你更看重哪一端？' },
  { key: 'change',     short: '变革', low: '尊重传统', high: '推动变革', desc: '面对旧制度与旧习俗，你倾向守护还是革新？' },
  { key: 'individual', short: '个人', low: '集体优先', high: '个人优先', desc: '集体利益与个人权利冲突时，你站在哪边？' },
  { key: 'market',     short: '市场', low: '国家干预', high: '自由市场', desc: '经济应由国家调控，还是交给市场？' },
  { key: 'global',     short: '世界', low: '民族国家', high: '世界主义', desc: '你更认同民族共同体，还是全球共同体？' },
  { key: 'secular',    short: '世俗', low: '宗教信仰', high: '世俗理性', desc: '公共生活中，宗教应占据什么位置？' },
  { key: 'revolution', short: '革命', low: '渐进改良', high: '激进革命', desc: '改变社会，你相信渐进改良还是彻底革命？' }
];

/* 每个派系的 profile 是其在七个维度上的"理想坐标" */
const FACTIONS = [
  {
    id: 'conservative',
    name: '普鲁士保守主义',
    en: 'Preußischer Konservatismus',
    period: '19 世纪 — 20 世纪初',
    color: '#4a4a4a',
    profile: { liberty: 15, change: 15, individual: 25, market: 40, global: 30, secular: 30, revolution: 15 },
    desc: '以容克贵族与普鲁士国家为根基，强调权威、秩序与传统。它捍卫君主制与等级社会的价值，对激进变革保持警惕，主张在既有制度框架内维持国家稳定。',
    figures: [
      { name: '奥托·冯·俾斯麦', note: '帝国首任宰相' },
      { name: '威廉一世', note: '德意志皇帝' }
    ]
  },
  {
    id: 'nationalliberal',
    name: '民族自由主义',
    en: 'National Liberalismus · 1848',
    period: '1848 — 1914',
    color: '#c8a415',
    profile: { liberty: 75, change: 65, individual: 70, market: 75, global: 55, secular: 65, revolution: 55 },
    desc: '1848 年革命的产物，主张宪政、议会统治与经济自由，同时把德意志统一视为核心目标。它介于旧秩序与激进革命之间，相信通过法律与工商业进步塑造现代民族国家。',
    figures: [
      { name: '鲁道夫·冯·本尼格森', note: '民族自由党领袖' },
      { name: '爱德华·拉斯克', note: '议会党团主席' }
    ]
  },
  {
    id: 'fdp',
    name: '自由民主党 · 经济自由主义',
    en: 'FDP · Wirtschaftsliberalismus',
    period: '1945 — 至今',
    color: '#e8c326',
    profile: { liberty: 92, change: 55, individual: 92, market: 95, global: 78, secular: 85, revolution: 50 },
    desc: '战后的自由主义代表，把个人权利、法治与自由市场置于首位。它主张小政府、减税与放松管制，在社会议题上偏向开明，在经济议题上坚决反对国家过度干预。',
    figures: [
      { name: '汉斯-迪特里希·根舍', note: '长期担任外长' },
      { name: '瓦尔特·谢尔', note: '联邦总统' }
    ]
  },
  {
    id: 'spd',
    name: '社会民主主义',
    en: 'Sozialdemokratie · SPD',
    period: '1863 — 至今',
    color: '#c0392b',
    profile: { liberty: 58, change: 65, individual: 38, market: 20, global: 75, secular: 82, revolution: 25 },
    desc: '起源于工人运动，追求社会公平、福利国家与劳资共决。它接受议会民主与市场经济，但主张国家通过再分配与社会保障矫正不平等，走渐进改良道路。',
    figures: [
      { name: '威利·勃兰特', note: '联邦总理' },
      { name: '奥古斯特·倍倍尔', note: '工人运动领袖' }
    ]
  },
  {
    id: 'kommunist',
    name: '共产主义 · 斯巴达克派',
    en: 'Kommunismus · Spartakusbund',
    period: '1918 — 至今',
    color: '#8e1b1b',
    profile: { liberty: 25, change: 92, individual: 10, market: 5, global: 85, secular: 92, revolution: 95 },
    desc: '以马克思主义为理论基点，主张无产阶级国际主义与生产资料公有。它认为旧国家机器必须被彻底打碎，通过革命而非改良实现阶级消亡与社会重构。',
    figures: [
      { name: '罗莎·卢森堡', note: '斯巴达克同盟领袖' },
      { name: '卡尔·李卜克内西', note: '斯巴达克同盟领袖' }
    ]
  },
  {
    id: 'dnvp',
    name: '德意志民族党 · 泛日耳曼主义',
    en: 'DNVP · Pangermanismus',
    period: '1871 — 1945',
    color: '#2c3e50',
    profile: { liberty: 25, change: 25, individual: 20, market: 35, global: 10, secular: 25, revolution: 30 },
    desc: '魏玛时期右翼民族主义政党，强调民族共同体高于个人、国家权威与文化传统。它反对凡尔赛体系与议会妥协，主张强有力的国家与德意志民族的外部扩张。',
    figures: [
      { name: '阿尔弗雷德·胡根贝格', note: '党魁、报业巨头' },
      { name: '保罗·冯·兴登堡', note: '总统，右翼阵营象征' }
    ]
  },
  {
    id: 'nsdap',
    name: '国家社会主义 · 纳粹',
    en: 'Nationalsozialismus · NSDAP',
    period: '1919 — 1945',
    color: '#3b2f2f',
    profile: { liberty: 5, change: 45, individual: 5, market: 15, global: 0, secular: 50, revolution: 85 },
    desc: '以种族主义、极权统治与扩张主义为核心，通过煽动民族仇恨与暴力夺权，给欧洲带来毁灭性灾难。此处仅作为历史光谱的极端参照点收录，用于认识极端政治的危险。',
    figures: [
      { name: '阿道夫·希特勒', note: '元首、总理' },
      { name: '赫尔曼·戈林', note: '核心领导层' }
    ]
  },
  {
    id: 'zentrum',
    name: '中央党 · 基督教民主',
    en: 'Zentrum · CDU/CSU',
    period: '1870 — 至今',
    color: '#7d5a3c',
    profile: { liberty: 45, change: 30, individual: 38, market: 50, global: 50, secular: 20, revolution: 20 },
    desc: '以天主教社会教义为根基，强调家庭、共同体与人格尊严。战后发展出"社会市场经济"理念：在自由市场效率与国家社会保障之间寻求平衡，重视宗教伦理的公共角色。',
    figures: [
      { name: '康拉德·阿登纳', note: '联邦总理' },
      { name: '路德维希·艾哈德', note: '社会市场经济设计者' }
    ]
  },
  {
    id: 'gruene',
    name: '绿党',
    en: 'Bündnis 90 / Die Grünen',
    period: '1980 — 至今',
    color: '#3f7d4e',
    profile: { liberty: 72, change: 82, individual: 45, market: 30, global: 88, secular: 70, revolution: 55 },
    desc: '后物质主义运动的代表，将生态可持续、和平与社会正义置于经济扩张之上。它批判民族国家与消费主义，主张通过生活方式与制度革新推动社会转型，态度开明而激进。',
    figures: [
      { name: '约施卡·菲舍尔', note: '外长、绿党领袖' },
      { name: '里卡达·兴策', note: '联合主席' }
    ]
  }
];

/* 21 道情境题：每题聚焦一个维度，四个选项分别对应 10 / 35 / 65 / 90 分 */
const QUESTIONS = [
  {
    dim: 'liberty',
    scene: '你的城市爆发大规模抗议，政府以"维护公共秩序"为由宣布禁止一切集会。你的第一反应是？',
    options: [
      { text: '完全支持，没有秩序就谈不上自由。', value: 10 },
      { text: '可以理解，但禁令范围应当收窄。', value: 35 },
      { text: '表示反对，应通过法律途径申诉。', value: 65 },
      { text: '坚决反对，集会自由不可让渡。', value: 90 }
    ]
  },
  {
    dim: 'liberty',
    scene: '学校发现学生私下传播"不当思想"，校方拟给予处分。你会怎样表态？',
    options: [
      { text: '支持严惩，纪律是教育之本。', value: 10 },
      { text: '支持批评教育，但不必处分。', value: 35 },
      { text: '反对处分，主张公开辩论。', value: 65 },
      { text: '强烈反对，思想自由高于纪律。', value: 90 }
    ]
  },
  {
    dim: 'liberty',
    scene: '一名官员因举报上级腐败而被"调岗"到边缘部门。你认为？',
    options: [
      { text: '举报破坏层级秩序，应受惩罚。', value: 10 },
      { text: '程序有瑕疵，但可以理解。', value: 35 },
      { text: '举报是权利，应保护举报人。', value: 65 },
      { text: '必须设立独立保护机构，举报权神圣不可侵犯。', value: 90 }
    ]
  },
  {
    dim: 'change',
    scene: '德国拟修改一项延续百年的传统法律。你的立场是？',
    options: [
      { text: '传统承载智慧，绝不轻易改动。', value: 10 },
      { text: '可以微调，但核心不能动。', value: 35 },
      { text: '早该改革，支持大幅修订。', value: 65 },
      { text: '旧制度必须彻底推倒重建。', value: 90 }
    ]
  },
  {
    dim: 'change',
    scene: '社会习俗正在快速变化——婚姻、家庭、性别角色。你的态度是？',
    options: [
      { text: '坚守传统价值，抵抗潮流。', value: 10 },
      { text: '接受部分变化，但保留核心。', value: 35 },
      { text: '拥抱变化，这是社会进步。', value: 65 },
      { text: '主动加速变革，打破一切陈规。', value: 90 }
    ]
  },
  {
    dim: 'change',
    scene: '一座有争议的历史雕像被要求拆除。你的看法是？',
    options: [
      { text: '坚决保留，历史不容抹杀。', value: 10 },
      { text: '保留，但加设说明牌 contextualize。', value: 35 },
      { text: '支持拆除，它代表旧秩序。', value: 65 },
      { text: '拆除，并以此为契机彻底反思历史。', value: 90 }
    ]
  },
  {
    dim: 'individual',
    scene: '为了一项城市大型工程，需要征收部分居民的土地。你主张？',
    options: [
      { text: '公共利益优先，居民应服从。', value: 10 },
      { text: '可以征收，但须给予合理补偿。', value: 35 },
      { text: '除非居民自愿，否则不应强征。', value: 65 },
      { text: '私有财产绝对不可侵犯。', value: 90 }
    ]
  },
  {
    dim: 'individual',
    scene: '重大公共危机中，政府要求全民限制出行、强制佩戴口罩。你的反应是？',
    options: [
      { text: '无条件配合，集体安全至上。', value: 10 },
      { text: '大体配合，但希望措施有期限。', value: 35 },
      { text: '质疑必要性，反对强制。', value: 65 },
      { text: '强烈反对，个人自由不可侵犯。', value: 90 }
    ]
  },
  {
    dim: 'individual',
    scene: '公司要求员工无偿加班支援紧急项目，员工拒绝。你站在哪边？',
    options: [
      { text: '集体目标优先，员工应服从。', value: 10 },
      { text: '可以协商，但需给予补偿。', value: 35 },
      { text: '支持员工拒绝，劳动权利须尊重。', value: 65 },
      { text: '无偿加班就是剥削，应坚决抵制。', value: 90 }
    ]
  },
  {
    dim: 'market',
    scene: '经济衰退，一家大型企业濒临破产。政府应该？',
    options: [
      { text: '直接接管，由国家统一经营。', value: 10 },
      { text: '大力救助和调控，全力保障就业。', value: 35 },
      { text: '提供有限救助，让市场完成出清。', value: 65 },
      { text: '不干预，破产是市场选择的必然结果。', value: 90 }
    ]
  },
  {
    dim: 'market',
    scene: '药品价格过高，许多民众看不起病。你主张？',
    options: [
      { text: '由国家统一生产并定价。', value: 10 },
      { text: '政府限价，并扩大医保补贴。', value: 35 },
      { text: '引入更多竞争，让市场降价。', value: 65 },
      { text: '完全自由定价，市场会自行调节。', value: 90 }
    ]
  },
  {
    dim: 'market',
    scene: '对于设立"最低工资"立法，你的态度是？',
    options: [
      { text: '应由国家统一规定较高标准。', value: 10 },
      { text: '支持设立适度的最低工资。', value: 35 },
      { text: '反对，会推高失业率。', value: 65 },
      { text: '强烈反对，此举扭曲劳动力市场。', value: 90 }
    ]
  },
  {
    dim: 'global',
    scene: '国家迎来大规模移民潮。你的态度是？',
    options: [
      { text: '严格限制，保护民族文化的纯粹性。', value: 10 },
      { text: '有条件接收，但强调同化融入。', value: 35 },
      { text: '欢迎移民，多元让社会更丰富。', value: 65 },
      { text: '开放边境，迈向全球公民社会。', value: 90 }
    ]
  },
  {
    dim: 'global',
    scene: '欧盟要求本国让渡一部分主权给共同机构。你的立场是？',
    options: [
      { text: '坚决反对，国家主权不可让渡。', value: 10 },
      { text: '有选择地让渡，保留核心主权。', value: 35 },
      { text: '支持一体化，让渡是必然趋势。', value: 65 },
      { text: '全力支持，民族国家应当被超越。', value: 90 }
    ]
  },
  {
    dim: 'global',
    scene: '德语语言文化在邻国受到挤压。你主张？',
    options: [
      { text: '不惜代价保护，包括强硬外交手段。', value: 10 },
      { text: '提供外交与文化支持，谨慎行事。', value: 35 },
      { text: '仅在普遍人权框架下予以关注。', value: 65 },
      { text: '民族与文化边界本就无意义，无需特别干预。', value: 90 }
    ]
  },
  {
    dim: 'secular',
    scene: '你认为国家法律与宗教教义应当是什么关系？',
    options: [
      { text: '法律必须以宗教教义为基础。', value: 10 },
      { text: '尊重宗教传统，但法律保持独立。', value: 35 },
      { text: '法律应完全世俗化。', value: 65 },
      { text: '宗教应彻底退出公共生活。', value: 90 }
    ]
  },
  {
    dim: 'secular',
    scene: '公立学校是否允许宗教教育或宗教符号？',
    options: [
      { text: '应当允许，乃至推广。', value: 10 },
      { text: '自愿参加可以，不作强制。', value: 35 },
      { text: '不应允许，学校必须保持中立。', value: 65 },
      { text: '坚决反对，任何宗教符号都应禁止。', value: 90 }
    ]
  },
  {
    dim: 'secular',
    scene: '谈到"上帝"或超越性，你的立场最接近？',
    options: [
      { text: '信仰是个人与社会的根基。', value: 10 },
      { text: '个人可以相信，但不必强求他人。', value: 35 },
      { text: '我是怀疑论者，但不排斥信仰的价值。', value: 65 },
      { text: '坚定无神论，宗教只是迷信。', value: 90 }
    ]
  },
  {
    dim: 'revolution',
    scene: '社会存在严重不公。最有效的解决方案是？',
    options: [
      { text: '在现有框架内逐步改善。', value: 10 },
      { text: '推动立法改革，循序渐进。', value: 35 },
      { text: '需要大规模结构性改革。', value: 65 },
      { text: '必须彻底革命，推翻旧制度。', value: 90 }
    ]
  },
  {
    dim: 'revolution',
    scene: '一场群众运动正在冲击现有政权。你的态度是？',
    options: [
      { text: '秩序优先，支持恢复秩序。', value: 10 },
      { text: '理解诉求，但反对暴力。', value: 35 },
      { text: '支持运动，要求当权者改革。', value: 65 },
      { text: '全力支持革命，这是唯一出路。', value: 90 }
    ]
  },
  {
    dim: 'revolution',
    scene: '面对一个根深蒂固的旧制度，你认为？',
    options: [
      { text: '旧制度有其合理性，应予以维护。', value: 10 },
      { text: '通过选举与议会慢慢改变。', value: 35 },
      { text: '需要强力推动，实现快速突变。', value: 65 },
      { text: '只有暴力革命才能带来彻底变革。', value: 90 }
    ]
  }
];
