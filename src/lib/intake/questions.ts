/** Intake 问题类型 */
export type QuestionType = "single" | "multi" | "text" | "textarea";

/** 单个选项 */
export interface IntakeOption {
  label: string;
  value: string;
}

/** 单个问题 */
export interface IntakeQuestion {
  id: string;
  title: string;
  subtitle?: string;
  type: QuestionType;
  options?: IntakeOption[];
  placeholder?: string;
  maxSelect?: number;
  required: boolean;
  /** textarea 的行数 */
  rows?: number;
}

/** 单个步骤 */
export interface IntakeStepData {
  id: string;
  title: string;
  subtitle: string;
  questions: IntakeQuestion[];
}

/** 所有 intake 步骤定义 */
export const INTAKE_STEPS: IntakeStepData[] = [
  // ========== Step 1: 基础信息 ==========
  {
    id: "basic",
    title: "基本情况",
    subtitle: "先简单了解一下你",
    questions: [
      {
        id: "age_range",
        title: "你的年龄段",
        type: "single",
        required: true,
        options: [
          { label: "18-22岁", value: "18-22" },
          { label: "23-27岁", value: "23-27" },
          { label: "28-32岁", value: "28-32" },
          { label: "33-40岁", value: "33-40" },
          { label: "41-50岁", value: "41-50" },
          { label: "50岁以上", value: "50+" },
        ],
      },
      {
        id: "gender",
        title: "性别",
        type: "single",
        required: false,
        options: [
          { label: "男", value: "男" },
          { label: "女", value: "女" },
          { label: "其他", value: "其他" },
          { label: "不愿透露", value: "不透露" },
        ],
      },
      {
        id: "city",
        title: "你现在在哪座城市",
        type: "text",
        placeholder: "如：北京、上海、深圳、成都...",
        required: true,
      },
      {
        id: "city_tier",
        title: "城市级别",
        type: "single",
        required: true,
        options: [
          { label: "一线", value: "一线城市" },
          { label: "新一线", value: "新一线" },
          { label: "二线", value: "二线" },
          { label: "三线及以下", value: "三线及以下" },
          { label: "海外", value: "海外" },
        ],
      },
      {
        id: "hometown",
        title: "你的家乡/户籍所在地",
        subtitle: "选填，了解你是否在异地发展",
        type: "text",
        placeholder: "如：河南郑州、广东潮汕、四川乐山...",
        required: false,
      },
      {
        id: "health",
        title: "身体健康状况",
        type: "single",
        required: false,
        options: [
          { label: "很健康", value: "健康" },
          { label: "亚健康/常疲劳", value: "亚健康" },
          { label: "有慢性病/旧疾", value: "慢性病" },
          { label: "有心理健康困扰", value: "心理健康" },
          { label: "不想说", value: "不透露" },
        ],
      },
    ],
  },

  // ========== Step 2: 教育背景 ==========
  {
    id: "education",
    title: "教育背景",
    subtitle: "院校和专业是推演的重要参考",
    questions: [
      {
        id: "education_level",
        title: "最高学历",
        type: "single",
        required: true,
        options: [
          { label: "高中及以下", value: "高中及以下" },
          { label: "大专", value: "大专" },
          { label: "本科", value: "本科" },
          { label: "硕士", value: "硕士" },
          { label: "博士", value: "博士" },
          { label: "在读中", value: "在读" },
        ],
      },
      {
        id: "school_tier",
        title: "院校层次",
        type: "single",
        required: false,
        options: [
          { label: "985/双一流A", value: "985" },
          { label: "211/双一流B", value: "211" },
          { label: "普通一本", value: "一本" },
          { label: "二本", value: "二本" },
          { label: "三本/民办", value: "三本" },
          { label: "大专/高职", value: "专科" },
          { label: "海外TOP100", value: "海外TOP100" },
          { label: "海外其他", value: "海外其他" },
          { label: "不适用", value: "N/A" },
        ],
      },
      {
        id: "school_name",
        title: "毕业/在读院校名称",
        subtitle: "选填，具体院校可以让推演更精准",
        type: "text",
        placeholder: "如：武汉大学、浙江大学、北京邮电大学...",
        required: false,
      },
      {
        id: "major",
        title: "专业方向",
        type: "text",
        placeholder: "如：计算机科学、金融学、机械工程、临床医学...",
        required: false,
      },
      {
        id: "education_extra",
        title: "教育经历中有什么特别的吗",
        subtitle: "选填。比如跨专业、复读、退学重考、海外交换、竞赛获奖等，这些往往是重要的性格信号",
        type: "textarea",
        rows: 2,
        placeholder: "如：本科学的土木，研究生转了计算机；大三休学创业过一年...",
        required: false,
      },
      {
        id: "school_detail",
        title: "补充你的教育经历细节",
        subtitle: "写得越详细，AI推演越精准。比如：是否转过专业、GPA大概多少、拿过什么奖学金、有没有含金量高的实习",
        type: "textarea",
        rows: 3,
        placeholder: "如：大三从会计转到了数据科学，GPA 3.6/4.0，在字节实习过半年...",
        required: false,
      },
    ],
  },

  // ========== Step 3: 职业与收入 ==========
  {
    id: "career",
    title: "职业与收入",
    subtitle: "了解你的工作现状和发展路径",
    questions: [
      {
        id: "career_status",
        title: "当前状态",
        type: "single",
        required: true,
        options: [
          { label: "在校学生", value: "在校学生" },
          { label: "在职", value: "在职" },
          { label: "自由职业", value: "自由职业" },
          { label: "创业中", value: "创业" },
          { label: "求职中", value: "求职中" },
          { label: "全职家庭", value: "全职家庭" },
          { label: "Gap中", value: "Gap" },
        ],
      },
      {
        id: "industry",
        title: "所在行业",
        type: "text",
        placeholder: "如：互联网、金融、教育、制造、医疗、体制内...",
        required: false,
      },
      {
        id: "job_title",
        title: "岗位/角色",
        type: "text",
        placeholder: "如：产品经理、前端工程师、销售总监、公务员...",
        required: false,
      },
      {
        id: "company_type",
        title: "公司/单位类型",
        type: "single",
        required: false,
        options: [
          { label: "大厂/头部企业", value: "大厂" },
          { label: "中型企业", value: "中型" },
          { label: "小型/初创", value: "小型" },
          { label: "外企", value: "外企" },
          { label: "国企/央企", value: "国企" },
          { label: "体制内/事业单位", value: "体制内" },
          { label: "自己的公司", value: "自营" },
          { label: "不适用", value: "N/A" },
        ],
      },
      {
        id: "work_years",
        title: "工作年限",
        type: "single",
        required: false,
        options: [
          { label: "还没工作", value: "0" },
          { label: "1-2年", value: "1-2年" },
          { label: "3-5年", value: "3-5年" },
          { label: "6-10年", value: "6-10年" },
          { label: "10年以上", value: "10年+" },
        ],
      },
      {
        id: "income",
        title: "年收入区间（税前）",
        type: "single",
        required: false,
        options: [
          { label: "暂无收入", value: "无收入" },
          { label: "10万以下", value: "<10万" },
          { label: "10-20万", value: "10-20万" },
          { label: "20-40万", value: "20-40万" },
          { label: "40-70万", value: "40-70万" },
          { label: "70-100万", value: "70-100万" },
          { label: "100万以上", value: "100万+" },
        ],
      },
      {
        id: "job_satisfaction",
        title: "对当前工作/状态的满意度",
        type: "single",
        required: false,
        options: [
          { label: "很满意", value: "很满意" },
          { label: "还行", value: "还行" },
          { label: "一般", value: "一般" },
          { label: "不太满意", value: "不太满意" },
          { label: "很不满意", value: "很不满意" },
          { label: "不适用", value: "N/A" },
        ],
      },
      {
        id: "career_story",
        title: "简单聊聊你的职业经历",
        subtitle: "写得越详细，推演越准。比如换过几份工作、为什么换、有没有转行、目前的瓶颈是什么",
        type: "textarea",
        rows: 3,
        placeholder: "如：毕业后在华为干了3年后端开发，觉得太卷跳到一家B轮创业公司做技术负责人，收入涨了但压力也大，现在纠结要不要回大厂...",
        required: false,
      },
      {
        id: "side_income",
        title: "有无副业/被动收入",
        type: "single",
        required: false,
        options: [
          { label: "没有", value: "没有" },
          { label: "有，月入5000以下", value: "月入5000以下" },
          { label: "有，月入5000-2万", value: "月入5000-2万" },
          { label: "有，月入2万以上", value: "月入2万以上" },
        ],
      },
    ],
  },

  // ========== Step 4: 财务与家庭 ==========
  {
    id: "finance_family",
    title: "财务与家庭",
    subtitle: "这些信息帮助评估你的约束和支撑",
    questions: [
      {
        id: "savings",
        title: "目前的存款/可支配资金",
        type: "single",
        required: false,
        options: [
          { label: "月光/负数", value: "月光" },
          { label: "5万以下", value: "<5万" },
          { label: "5-20万", value: "5-20万" },
          { label: "20-50万", value: "20-50万" },
          { label: "50-100万", value: "50-100万" },
          { label: "100万以上", value: "100万+" },
        ],
      },
      {
        id: "monthly_expense",
        title: "月均支出大概多少",
        type: "single",
        required: false,
        options: [
          { label: "3000以下", value: "3000以下" },
          { label: "3000-8000", value: "3000-8000" },
          { label: "8000-1.5万", value: "8000-1.5万" },
          { label: "1.5-3万", value: "1.5-3万" },
          { label: "3万以上", value: "3万以上" },
        ],
      },
      {
        id: "has_property",
        title: "是否有房产",
        type: "single",
        required: false,
        options: [
          { label: "无房产", value: "无" },
          { label: "有，在还贷", value: "有房在还贷" },
          { label: "有，已还清", value: "有房已还清" },
          { label: "家里有，不在自己名下", value: "家里有房" },
        ],
      },
      {
        id: "investment",
        title: "投资/理财情况",
        type: "multi",
        maxSelect: 4,
        required: false,
        options: [
          { label: "没有投资", value: "没有投资" },
          { label: "银行理财/货基", value: "银行理财/货基" },
          { label: "股票/基金", value: "股票/基金" },
          { label: "房产投资", value: "房产投资" },
          { label: "加密货币", value: "加密货币" },
          { label: "创业投资", value: "创业投资" },
        ],
      },
      {
        id: "debt",
        title: "主要负债情况",
        type: "multi",
        maxSelect: 5,
        required: false,
        options: [
          { label: "无负债", value: "无负债" },
          { label: "房贷", value: "房贷" },
          { label: "车贷", value: "车贷" },
          { label: "消费贷/信用卡", value: "消费贷" },
          { label: "学贷", value: "学贷" },
          { label: "亲友借款", value: "亲友借款" },
        ],
      },
      {
        id: "relationship",
        title: "感情状态",
        type: "single",
        required: true,
        options: [
          { label: "单身", value: "单身" },
          { label: "恋爱中", value: "恋爱中" },
          { label: "已婚", value: "已婚" },
          { label: "离异", value: "离异" },
          { label: "不愿透露", value: "不透露" },
        ],
      },
      {
        id: "partner_info",
        title: "伴侣的基本情况",
        subtitle: "选填。如果有伴侣，TA的职业、收入水平、人生规划会影响你们的共同时间线",
        type: "textarea",
        rows: 2,
        placeholder: "如：女友28岁，在深圳做设计师，月薪1.5万，她想回成都但我在深圳发展...",
        required: false,
      },
      {
        id: "children",
        title: "子女情况",
        type: "single",
        required: false,
        options: [
          { label: "没有小孩", value: "无" },
          { label: "有，学龄前", value: "学龄前" },
          { label: "有，在读书", value: "在读" },
          { label: "有，已成年", value: "成年" },
          { label: "计划近几年要", value: "计划中" },
          { label: "不打算要", value: "不要" },
        ],
      },
      {
        id: "parents_situation",
        title: "父母的情况",
        subtitle: "选填。父母的状况是很多人做决策时的重要变量",
        type: "textarea",
        rows: 2,
        placeholder: "如：父母都在老家，50多岁，身体还行，有退休金但不多。他们希望我回去...",
        required: false,
      },
      {
        id: "family_burden",
        title: "家庭责任压力",
        type: "multi",
        maxSelect: 5,
        required: false,
        options: [
          { label: "无特别压力", value: "无" },
          { label: "需赡养父母", value: "赡养父母" },
          { label: "子女教育支出大", value: "子女教育" },
          { label: "有家人生病", value: "家人生病" },
          { label: "需帮衬兄弟姐妹", value: "帮衬亲属" },
          { label: "照顾老人", value: "照顾老人" },
        ],
      },
    ],
  },

  // ========== Step 5: 性格与价值观 ==========
  {
    id: "values",
    title: "你是什么样的人",
    subtitle: "了解你的内在倾向，这会影响时间线的推演方向",
    questions: [
      {
        id: "work_view",
        title: "工作对你来说是什么",
        type: "single",
        required: true,
        options: [
          { label: "生存工具，赚钱就行", value: "生存工具" },
          { label: "事业追求，想做出成绩", value: "事业追求" },
          { label: "自我实现，做喜欢的事", value: "自我实现" },
          { label: "社会贡献，想有影响力", value: "社会贡献" },
          { label: "说不清楚", value: "未明确" },
        ],
      },
      {
        id: "risk_preference",
        title: "面对重大选择，你更倾向",
        type: "single",
        required: true,
        options: [
          { label: "稳定优先，不折腾", value: "保守" },
          { label: "稳中求进，适度冒险", value: "稳健" },
          { label: "敢于冒险，追求高回报", value: "激进" },
          { label: "看情况，没有固定倾向", value: "灵活" },
        ],
      },
      {
        id: "life_priority",
        title: "以下哪些对你最重要",
        subtitle: "最多选3个",
        type: "multi",
        maxSelect: 3,
        required: true,
        options: [
          { label: "赚更多钱", value: "财富" },
          { label: "家庭幸福", value: "家庭" },
          { label: "个人自由", value: "自由" },
          { label: "事业成就", value: "成就" },
          { label: "内心平静", value: "平静" },
          { label: "社会地位", value: "地位" },
          { label: "健康长寿", value: "健康" },
          { label: "精神成长", value: "精神" },
        ],
      },
      {
        id: "biggest_anxiety",
        title: "目前最大的焦虑来源",
        type: "single",
        required: true,
        options: [
          { label: "钱不够", value: "经济压力" },
          { label: "职业没前途/天花板", value: "职业瓶颈" },
          { label: "感情/婚姻问题", value: "感情问题" },
          { label: "家庭压力/父母期望", value: "家庭压力" },
          { label: "迷茫不知道要什么", value: "方向迷茫" },
          { label: "健康/精力问题", value: "健康担忧" },
          { label: "年龄焦虑", value: "年龄焦虑" },
          { label: "没什么焦虑", value: "无特别焦虑" },
        ],
      },
      {
        id: "biggest_regret",
        title: "目前最大的人生遗憾",
        type: "single",
        required: false,
        options: [
          { label: "没什么遗憾", value: "没什么遗憾" },
          { label: "选错了专业/学校", value: "选错了专业/学校" },
          { label: "错过了某个职业机会", value: "错过了某个职业机会" },
          { label: "感情上的遗憾", value: "感情上的遗憾" },
          { label: "没有早点开始理财", value: "没有早点开始理财" },
          { label: "没有照顾好健康", value: "没有照顾好健康" },
          { label: "花太多时间在不值得的事上", value: "花太多时间在不值得的事上" },
        ],
      },
      {
        id: "ideal_life",
        title: "描述一下你理想中的一天",
        subtitle: "写得越详细越好。从早到晚，你理想的日常生活是什么样的？这能帮AI理解你真正想要的生活方式",
        type: "textarea",
        rows: 3,
        placeholder: "如：早上自然醒不用闹钟，去楼下咖啡店工作到中午，下午健身或见朋友，晚上陪家人...",
        required: false,
      },
      {
        id: "personality_desc",
        title: "用你自己的话形容一下自己是什么样的人",
        subtitle: "选填但推荐填。性格、做事风格、优缺点都行。写得越真实，推演越准",
        type: "textarea",
        rows: 3,
        placeholder: "如：做事比较纠结，想得多做得少。对自己要求高但执行力一般。朋友少但关系深。对钱不太敏感但最近开始焦虑了...",
        required: false,
      },
    ],
  },

  // ========== Step 6: 目标与困惑 ==========
  {
    id: "goals",
    title: "你想去哪里",
    subtitle: "最后几个问题，帮助我们推演你的时间线",
    questions: [
      {
        id: "five_year_goal",
        title: "5年后你希望自己是什么状态",
        subtitle: "写得越具体越好。收入、城市、职位、生活方式都可以写",
        type: "textarea",
        rows: 3,
        placeholder: "如：年薪50万+，在杭州买了房，结了婚，工作不太卷，有自己的时间做副业...",
        required: true,
      },
      {
        id: "ten_year_vision",
        title: "10年后呢？更远的愿景",
        subtitle: "选填。想得越远，时间线推演越有纵深",
        type: "textarea",
        rows: 2,
        placeholder: "如：40岁前实现财务自由，可以选择自己想做的事...",
        required: false,
      },
      {
        id: "want_to_change",
        title: "如果只能改变一件事，你最想改变什么",
        type: "single",
        required: true,
        options: [
          { label: "收入水平", value: "收入" },
          { label: "工作内容/行业", value: "工作" },
          { label: "所在城市", value: "城市" },
          { label: "感情状态", value: "感情" },
          { label: "生活节奏/压力", value: "节奏" },
          { label: "自己的能力/认知", value: "能力" },
          { label: "身体健康", value: "健康" },
          { label: "都挺好的", value: "无需改变" },
        ],
      },
      {
        id: "main_concern",
        title: "你目前最纠结/困惑的事",
        subtitle: "写得越具体，时间线越有针对性。这个问题的回答会显著影响推演结果",
        type: "textarea",
        rows: 3,
        placeholder: "如：在纠结要不要离开北京回成都。北京机会多但压力大，成都离家近但怕发展受限。女朋友想回去，我还在犹豫...",
        required: true,
      },
      {
        id: "focus_areas",
        title: "你最希望时间线重点分析哪些方面",
        subtitle: "最多选3个",
        type: "multi",
        maxSelect: 3,
        required: true,
        options: [
          { label: "职业发展路径", value: "职业" },
          { label: "财务/收入增长", value: "财务" },
          { label: "感情与家庭规划", value: "感情" },
          { label: "城市选择与生活方式", value: "城市" },
          { label: "个人成长与认知", value: "成长" },
          { label: "健康与生活质量", value: "健康" },
        ],
      },
      {
        id: "anything_else",
        title: "还有什么想补充的",
        subtitle: "选填。任何你觉得会影响人生走向的信息都可以写在这里",
        type: "textarea",
        rows: 3,
        placeholder: "如：我有个副业每月能赚5000；我正在考虑移民；我有一笔可能的遗产；我最近在考CPA...",
        required: false,
      },
    ],
  },
];

/** Intake 答案类型 */
export type IntakeAnswers = Record<string, string | string[]>;

/** 将 intake 答案转为可读的文本摘要（给AI用） */
export function intakeAnswersToSummary(answers: IntakeAnswers): string {
  const lines: string[] = [];

  const map: Record<string, string> = {
    age_range: "年龄段",
    gender: "性别",
    city: "所在城市",
    city_tier: "城市级别",
    hometown: "家乡/户籍",
    health: "健康状况",
    education_level: "学历",
    school_tier: "院校层次",
    school_name: "院校名称",
    major: "专业方向",
    education_extra: "教育经历补充",
    school_detail: "教育细节",
    career_status: "职业状态",
    industry: "行业",
    job_title: "岗位",
    company_type: "公司类型",
    work_years: "工作年限",
    income: "年收入",
    job_satisfaction: "工作满意度",
    career_story: "职业经历详述",
    side_income: "副业收入",
    savings: "存款",
    monthly_expense: "月支出",
    has_property: "房产情况",
    investment: "投资情况",
    debt: "负债",
    relationship: "感情状态",
    partner_info: "伴侣情况",
    children: "子女",
    parents_situation: "父母情况",
    family_burden: "家庭责任",
    work_view: "工作观",
    risk_preference: "风险偏好",
    life_priority: "最重要的事",
    biggest_anxiety: "最大焦虑",
    biggest_regret: "最大遗憾",
    ideal_life: "理想的一天",
    personality_desc: "自我描述",
    five_year_goal: "5年目标",
    ten_year_vision: "10年愿景",
    want_to_change: "最想改变",
    main_concern: "最困惑的事",
    focus_areas: "重点分析方向",
    anything_else: "补充信息",
  };

  for (const [key, label] of Object.entries(map)) {
    const val = answers[key];
    if (!val || (typeof val === "string" && val.trim() === "")) continue;
    if (Array.isArray(val) && val.length === 0) continue;
    const display = Array.isArray(val) ? val.join("、") : val;
    lines.push(`- ${label}：${display}`);
  }

  return lines.join("\n");
}
