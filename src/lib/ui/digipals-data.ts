import type {
  AvailabilityConsentRow,
  AvailabilityResponseRow,
  DashboardActivityItem,
  DashboardSummary,
  PlanDetail as LivePlanDetail,
  PlanSummary as LivePlanSummary,
  ProfileRow,
  UserSettingsRow,
  VenueSummary as LiveVenueSummary,
} from "@/lib/types/digipals";

export const APP_NAME = "Digipals Japan";
export const DEMO_BANNER = "デモ版です — 実際のデータではありません";
export const DEBOUNCE_MS = 200;

export type DataSourceMode = "auto" | "live" | "demo";

export type PlanStatus = "調整中" | "候補確定" | "予約待ち" | "完了";
export type ParticipantStatus = "参加可" | "再調整" | "未回答";
export type VenueStatus = "空席多め" | "要確認" | "人気";
export type MemoryTone = "成功" | "改善" | "再訪候補";

export type PlanListItem = {
  id: string;
  title: string;
  host: string;
  company: string;
  status: PlanStatus;
  scheduledDate: string;
  area: string;
  budget: string;
  guestCount: number;
  respondedCount: number;
  candidateCount: number;
  objective: string;
  nextAction: string;
  updatedAt: string;
};

export type Participant = {
  id: string;
  name: string;
  team: string;
  response: ParticipantStatus;
  preferredArea: string;
  note: string;
  updatedAt: string;
};

export type Venue = {
  id: string;
  name: string;
  area: string;
  category: string;
  score: number;
  travelMinutes: number;
  budgetPerPerson: string;
  status: VenueStatus;
  fit: string;
  highlights: string[];
  assignedPlanIds: string[];
};

export type Memory = {
  id: string;
  title: string;
  planId: string;
  planTitle: string;
  date: string;
  author: string;
  tone: MemoryTone;
  summary: string;
  takeaways: string[];
  tags: string[];
};

export type DashboardData = {
  kpis: Array<{
    id: string;
    label: string;
    value: string;
    delta: string;
    note: string;
  }>;
  monthlyTrend: Array<{
    label: string;
    created: number;
    confirmed: number;
  }>;
  responseTrend: Array<{
    label: string;
    responseRate: number;
    shortlistedVenues: number;
  }>;
  recentPlans: PlanListItem[];
  alerts: string[];
};

export type PlanDetailData = {
  plan: PlanListItem;
  participants: Participant[];
  agenda: string[];
  watchouts: string[];
  timeline: Array<{
    label: string;
    detail: string;
  }>;
  recommendedVenues: Venue[];
};

export type PlanFormData = {
  hosts: string[];
  areas: string[];
  objectives: string[];
  defaultTags: string[];
};

export type AvailabilityData = {
  plan: PlanListItem;
  slots: Array<{
    label: string;
    available: number;
    tentative: number;
    declined: number;
  }>;
  participants: Participant[];
  summary: {
    responseRate: number;
    bestSlot: string;
    undecided: number;
  };
};

export type ReservationData = {
  plan: PlanListItem;
  venue: Venue | null;
  shareTargets: string[];
  status: string;
  draftMessage: string;
  checklist: string[];
};

export type SettingsData = {
  notifications: boolean;
  digest: boolean;
  autoShare: boolean;
  defaultArea: string;
  weekStart: "月曜" | "日曜";
  visibility: "社内のみ" | "関係者のみ";
};

export type ProfileData = {
  name: string;
  role: string;
  team: string;
  email: string;
  phone: string;
  homeArea: string;
  favoriteCuisine: string;
};

export type ApiResult<T> = {
  data: T;
  isDemo: boolean;
};

const planCollection: PlanListItem[] = [
  {
    id: "plan-101",
    title: "4月度 パートナー会食",
    host: "佐藤 美咲",
    company: "営業企画",
    status: "調整中",
    scheduledDate: "2026-04-18T19:00:00+09:00",
    area: "丸の内",
    budget: "8,000円 / 人",
    guestCount: 6,
    respondedCount: 4,
    candidateCount: 5,
    objective: "代理店キーマンとの関係強化",
    nextAction: "候補日を1つに絞って最終確認",
    updatedAt: "2026-03-09T10:30:00+09:00",
  },
  {
    id: "plan-102",
    title: "新規提携オンボーディング会食",
    host: "高橋 涼",
    company: "事業推進",
    status: "候補確定",
    scheduledDate: "2026-04-22T18:30:00+09:00",
    area: "渋谷",
    budget: "7,500円 / 人",
    guestCount: 5,
    respondedCount: 5,
    candidateCount: 3,
    objective: "導入フローのすり合わせ",
    nextAction: "店の優先順位を参加者に共有",
    updatedAt: "2026-03-09T09:10:00+09:00",
  },
  {
    id: "plan-103",
    title: "採用候補者カジュアル会食",
    host: "井上 由香",
    company: "人事企画",
    status: "予約待ち",
    scheduledDate: "2026-04-15T19:30:00+09:00",
    area: "恵比寿",
    budget: "9,000円 / 人",
    guestCount: 4,
    respondedCount: 4,
    candidateCount: 2,
    objective: "カルチャーフィット確認",
    nextAction: "第一候補店へ予約連絡",
    updatedAt: "2026-03-08T18:05:00+09:00",
  },
  {
    id: "plan-104",
    title: "既存顧客アップセル会食",
    host: "山本 拓海",
    company: "顧客戦略",
    status: "調整中",
    scheduledDate: "2026-04-28T18:00:00+09:00",
    area: "新宿",
    budget: "10,000円 / 人",
    guestCount: 8,
    respondedCount: 3,
    candidateCount: 6,
    objective: "追加契約に向けた温度感把握",
    nextAction: "未回答者へリマインド",
    updatedAt: "2026-03-09T08:15:00+09:00",
  },
  {
    id: "plan-105",
    title: "プロダクト意見交換ディナー",
    host: "木村 智子",
    company: "プロダクト",
    status: "完了",
    scheduledDate: "2026-03-02T18:45:00+09:00",
    area: "日本橋",
    budget: "6,500円 / 人",
    guestCount: 5,
    respondedCount: 5,
    candidateCount: 4,
    objective: "既存ユーザーの課題確認",
    nextAction: "会食メモから改善テーマ整理",
    updatedAt: "2026-03-03T09:00:00+09:00",
  },
  {
    id: "plan-106",
    title: "四半期レビュー懇親会",
    host: "中村 雄太",
    company: "経営管理",
    status: "候補確定",
    scheduledDate: "2026-05-07T18:30:00+09:00",
    area: "銀座",
    budget: "12,000円 / 人",
    guestCount: 10,
    respondedCount: 8,
    candidateCount: 5,
    objective: "主要パートナーとの振り返り",
    nextAction: "席配置と乾杯挨拶を決定",
    updatedAt: "2026-03-09T11:20:00+09:00",
  },
];

const venueCollection: Venue[] = [
  {
    id: "venue-201",
    name: "割烹 霞庭",
    area: "丸の内",
    category: "和食",
    score: 94,
    travelMinutes: 4,
    budgetPerPerson: "8,500円",
    status: "空席多め",
    fit: "落ち着いた会話中心の商談会食に適合",
    highlights: ["個室あり", "アレルギー対応", "静かな席"],
    assignedPlanIds: ["plan-101", "plan-106"],
  },
  {
    id: "venue-202",
    name: "渋谷 炎ビストロ",
    area: "渋谷",
    category: "ビストロ",
    score: 89,
    travelMinutes: 6,
    budgetPerPerson: "7,200円",
    status: "人気",
    fit: "カジュアル寄りで提携先初回会食に向く",
    highlights: ["駅近", "ワイン提案", "コース相談可"],
    assignedPlanIds: ["plan-102"],
  },
  {
    id: "venue-203",
    name: "恵比寿 炉端 澄",
    area: "恵比寿",
    category: "炉端",
    score: 91,
    travelMinutes: 5,
    budgetPerPerson: "8,800円",
    status: "要確認",
    fit: "採用候補者との会話がしやすい半個室",
    highlights: ["半個室", "和洋折衷", "会話しやすい音量"],
    assignedPlanIds: ["plan-103"],
  },
  {
    id: "venue-204",
    name: "新宿 灯台グリル",
    area: "新宿",
    category: "グリル",
    score: 86,
    travelMinutes: 8,
    budgetPerPerson: "9,500円",
    status: "空席多め",
    fit: "大人数でも座りやすい動線",
    highlights: ["8名以上対応", "コース短縮可", "喫煙所近い"],
    assignedPlanIds: ["plan-104"],
  },
  {
    id: "venue-205",
    name: "茶寮 日本橋 結",
    area: "日本橋",
    category: "和食",
    score: 88,
    travelMinutes: 3,
    budgetPerPerson: "6,800円",
    status: "空席多め",
    fit: "振り返り会食の落ち着いた場に適合",
    highlights: ["完全個室", "抹茶デザート", "ランチ対応"],
    assignedPlanIds: ["plan-105"],
  },
  {
    id: "venue-206",
    name: "銀座 テラス十二",
    area: "銀座",
    category: "イタリアン",
    score: 92,
    travelMinutes: 4,
    budgetPerPerson: "11,000円",
    status: "人気",
    fit: "役員クラスを含む華やかな会食向け",
    highlights: ["テラス席", "ソムリエ常駐", "英語メニュー"],
    assignedPlanIds: ["plan-106"],
  },
  {
    id: "venue-207",
    name: "青山 庭の卓",
    area: "表参道",
    category: "モダン和食",
    score: 85,
    travelMinutes: 7,
    budgetPerPerson: "8,200円",
    status: "空席多め",
    fit: "少人数の関係構築に向いた柔らかな空気感",
    highlights: ["植物多め", "ノンアル充実", "ランチ可"],
    assignedPlanIds: [],
  },
  {
    id: "venue-208",
    name: "六本木 潮音",
    area: "六本木",
    category: "海鮮",
    score: 87,
    travelMinutes: 5,
    budgetPerPerson: "9,200円",
    status: "要確認",
    fit: "インパクトが必要な初回会食に向く",
    highlights: ["ライブキッチン", "個室あり", "日本酒豊富"],
    assignedPlanIds: [],
  },
];

const memoryCollection: Memory[] = [
  {
    id: "memory-301",
    title: "導入決裁者が席順を重視",
    planId: "plan-105",
    planTitle: "プロダクト意見交換ディナー",
    date: "2026-03-02T21:20:00+09:00",
    author: "木村 智子",
    tone: "成功",
    summary:
      "先方の意思決定者が会話の起点になりやすい席順を好み、序盤の雑談で温度感が上がった。",
    takeaways: ["入口から遠い席が好評", "最初の15分は業務以外の話題が有効"],
    tags: ["席順", "商談", "和食"],
  },
  {
    id: "memory-302",
    title: "採用候補者は静かな店を優先",
    planId: "plan-103",
    planTitle: "採用候補者カジュアル会食",
    date: "2026-03-05T20:05:00+09:00",
    author: "井上 由香",
    tone: "再訪候補",
    summary:
      "候補者がカルチャー面の質問をしやすいよう、BGMが控えめな半個室が効果的だった。",
    takeaways: ["面接後の会食は19時台が最適", "料理説明が長すぎない店がよい"],
    tags: ["採用", "半個室", "静か"],
  },
  {
    id: "memory-303",
    title: "大人数会食は開始15分前の集合導線が必要",
    planId: "plan-104",
    planTitle: "既存顧客アップセル会食",
    date: "2026-02-26T22:10:00+09:00",
    author: "山本 拓海",
    tone: "改善",
    summary:
      "参加者が別々に到着したため、店前待ち合わせよりも駅集合の案内を先に共有すべきだった。",
    takeaways: ["駅集合案内を事前送付", "大人数は席図共有があると安心"],
    tags: ["大人数", "導線", "共有"],
  },
  {
    id: "memory-304",
    title: "初回商談後は和食の安心感が高い",
    planId: "plan-101",
    planTitle: "4月度 パートナー会食",
    date: "2026-02-20T21:00:00+09:00",
    author: "佐藤 美咲",
    tone: "成功",
    summary:
      "コース進行がゆるやかな和食店では、案件の本題に自然に移りやすかった。",
    takeaways: ["乾杯後10分で本題に入れる進行が良い", "個室の照度が高すぎない店が好評"],
    tags: ["和食", "商談", "個室"],
  },
];

const participantMap: Record<string, Participant[]> = {
  "plan-101": [
    {
      id: "member-1",
      name: "鈴木 智弘",
      team: "営業",
      response: "参加可",
      preferredArea: "丸の内",
      note: "19時以降なら参加可能",
      updatedAt: "2026-03-09T09:32:00+09:00",
    },
    {
      id: "member-2",
      name: "石井 美和",
      team: "営業企画",
      response: "再調整",
      preferredArea: "東京駅周辺",
      note: "18日より19日を優先希望",
      updatedAt: "2026-03-08T18:20:00+09:00",
    },
    {
      id: "member-3",
      name: "小林 亮太",
      team: "事業推進",
      response: "参加可",
      preferredArea: "大手町",
      note: "和食なら歓迎",
      updatedAt: "2026-03-09T08:48:00+09:00",
    },
    {
      id: "member-4",
      name: "中川 真奈",
      team: "営業",
      response: "未回答",
      preferredArea: "丸の内",
      note: "確認待ち",
      updatedAt: "2026-03-07T17:40:00+09:00",
    },
    {
      id: "member-5",
      name: "伊藤 拓人",
      team: "顧客支援",
      response: "参加可",
      preferredArea: "銀座",
      note: "駅近を希望",
      updatedAt: "2026-03-08T10:10:00+09:00",
    },
    {
      id: "member-6",
      name: "渡辺 友紀",
      team: "営業企画",
      response: "未回答",
      preferredArea: "丸の内",
      note: "今週中に回答予定",
      updatedAt: "2026-03-06T12:00:00+09:00",
    },
  ],
  "plan-102": [
    {
      id: "member-7",
      name: "清水 颯太",
      team: "事業推進",
      response: "参加可",
      preferredArea: "渋谷",
      note: "18:30開始で確定",
      updatedAt: "2026-03-08T11:20:00+09:00",
    },
    {
      id: "member-8",
      name: "前田 里奈",
      team: "提携推進",
      response: "参加可",
      preferredArea: "渋谷",
      note: "コースは軽め希望",
      updatedAt: "2026-03-08T14:05:00+09:00",
    },
    {
      id: "member-9",
      name: "岡田 健吾",
      team: "プロダクト",
      response: "参加可",
      preferredArea: "表参道",
      note: "途中参加の可能性あり",
      updatedAt: "2026-03-09T08:00:00+09:00",
    },
    {
      id: "member-10",
      name: "浅野 智美",
      team: "事業推進",
      response: "参加可",
      preferredArea: "渋谷",
      note: "アレルギーなし",
      updatedAt: "2026-03-08T17:15:00+09:00",
    },
    {
      id: "member-11",
      name: "小沢 蓮",
      team: "提携推進",
      response: "参加可",
      preferredArea: "渋谷",
      note: "ワイン可",
      updatedAt: "2026-03-08T19:50:00+09:00",
    },
  ],
  "plan-103": [
    {
      id: "member-12",
      name: "村上 彩花",
      team: "人事企画",
      response: "参加可",
      preferredArea: "恵比寿",
      note: "候補者の到着に合わせたい",
      updatedAt: "2026-03-08T10:10:00+09:00",
    },
    {
      id: "member-13",
      name: "大西 誠",
      team: "開発",
      response: "参加可",
      preferredArea: "恵比寿",
      note: "静かな席なら望ましい",
      updatedAt: "2026-03-08T13:30:00+09:00",
    },
    {
      id: "member-14",
      name: "黒田 歩美",
      team: "人事企画",
      response: "参加可",
      preferredArea: "代官山",
      note: "候補者フォロー担当",
      updatedAt: "2026-03-08T18:10:00+09:00",
    },
    {
      id: "member-15",
      name: "福島 健太",
      team: "候補者",
      response: "参加可",
      preferredArea: "恵比寿",
      note: "肉料理が好み",
      updatedAt: "2026-03-08T16:40:00+09:00",
    },
  ],
  "plan-104": [
    {
      id: "member-16",
      name: "森下 玲奈",
      team: "顧客戦略",
      response: "未回答",
      preferredArea: "新宿",
      note: "返信待ち",
      updatedAt: "2026-03-07T15:15:00+09:00",
    },
    {
      id: "member-17",
      name: "橋本 慎吾",
      team: "顧客戦略",
      response: "参加可",
      preferredArea: "新宿",
      note: "大人数向けを希望",
      updatedAt: "2026-03-08T12:50:00+09:00",
    },
    {
      id: "member-18",
      name: "永田 菜摘",
      team: "顧客支援",
      response: "再調整",
      preferredArea: "新宿三丁目",
      note: "開始を30分後ろ倒し希望",
      updatedAt: "2026-03-08T17:45:00+09:00",
    },
  ],
  "plan-105": [
    {
      id: "member-19",
      name: "松田 優",
      team: "プロダクト",
      response: "参加可",
      preferredArea: "日本橋",
      note: "会食メモ済み",
      updatedAt: "2026-03-03T09:00:00+09:00",
    },
  ],
  "plan-106": [
    {
      id: "member-20",
      name: "平野 翼",
      team: "経営管理",
      response: "参加可",
      preferredArea: "銀座",
      note: "20時終了が理想",
      updatedAt: "2026-03-09T11:15:00+09:00",
    },
    {
      id: "member-21",
      name: "青木 沙紀",
      team: "提携推進",
      response: "参加可",
      preferredArea: "銀座",
      note: "英語対応可の店希望",
      updatedAt: "2026-03-09T10:20:00+09:00",
    },
    {
      id: "member-22",
      name: "原田 颯",
      team: "経営企画",
      response: "未回答",
      preferredArea: "銀座",
      note: "役員確認中",
      updatedAt: "2026-03-08T18:30:00+09:00",
    },
  ],
};

const planTimelineMap: Record<string, PlanDetailData["timeline"]> = {
  "plan-101": [
    { label: "3/10", detail: "候補日を一次共有" },
    { label: "3/14", detail: "参加可否の最終回収" },
    { label: "3/18", detail: "店舗候補を2店に絞り込み" },
    { label: "3/21", detail: "第一候補へ打診" },
  ],
  "plan-102": [
    { label: "3/09", detail: "参加者確定済み" },
    { label: "3/12", detail: "会食テーマを共有" },
    { label: "3/18", detail: "店舗最終決定" },
  ],
};

const planAgendaMap: Record<string, string[]> = {
  "plan-101": ["近況共有", "共同企画の進捗", "次四半期の提携案"],
  "plan-102": ["オンボーディング手順", "初月KPI", "連絡体制の確認"],
  "plan-103": ["会社紹介", "候補者からの質問", "入社後イメージ"],
  "plan-104": ["運用成果の共有", "追加契約の論点整理", "次回提案日確認"],
  "plan-106": ["四半期レビュー", "次施策の紹介", "感謝の場づくり"],
};

const planWatchoutsMap: Record<string, string[]> = {
  "plan-101": ["未回答者が2名残っている", "丸の内希望が多く銀座案は優先度低め"],
  "plan-102": ["人気店のため18時台は満席リスクあり"],
  "plan-103": ["候補者が静かな席を希望"],
  "plan-104": ["大人数のため駅集合案内が必要"],
  "plan-106": ["役員参加可否の最終確認待ち"],
};

const availabilityMap: Record<string, AvailabilityData> = {
  "plan-101": {
    plan: planCollection[0],
    slots: [
      { label: "4/18(金) 19:00", available: 4, tentative: 1, declined: 1 },
      { label: "4/19(土) 18:30", available: 3, tentative: 2, declined: 1 },
      { label: "4/22(火) 19:30", available: 5, tentative: 0, declined: 1 },
    ],
    participants: participantMap["plan-101"],
    summary: {
      responseRate: 67,
      bestSlot: "4/22(火) 19:30",
      undecided: 2,
    },
  },
  "plan-102": {
    plan: planCollection[1],
    slots: [
      { label: "4/22(水) 18:30", available: 5, tentative: 0, declined: 0 },
      { label: "4/23(木) 19:00", available: 4, tentative: 1, declined: 0 },
    ],
    participants: participantMap["plan-102"],
    summary: {
      responseRate: 100,
      bestSlot: "4/22(水) 18:30",
      undecided: 0,
    },
  },
  "plan-103": {
    plan: planCollection[2],
    slots: [
      { label: "4/15(水) 19:30", available: 4, tentative: 0, declined: 0 },
      { label: "4/16(木) 19:00", available: 3, tentative: 1, declined: 0 },
    ],
    participants: participantMap["plan-103"],
    summary: {
      responseRate: 100,
      bestSlot: "4/15(水) 19:30",
      undecided: 0,
    },
  },
};

const reservationMap: Record<string, ReservationData> = {
  "plan-101": {
    plan: planCollection[0],
    venue: venueCollection[0],
    shareTargets: ["社内参加者", "先方秘書", "担当営業"],
    status: "候補日を一本化できれば予約可能",
    draftMessage:
      "4月22日(火) 19:30より、丸の内エリアにて会食を予定しています。第一候補は割烹 霞庭です。ご都合に問題なければこの文面で確定連絡を送ります。",
    checklist: ["アレルギー確認", "個室指定", "席順メモ共有"],
  },
  "plan-102": {
    plan: planCollection[1],
    venue: venueCollection[1],
    shareTargets: ["社内参加者", "提携先担当者"],
    status: "共有文面の送信待ち",
    draftMessage:
      "4月22日(水) 18:30開始、渋谷の炎ビストロを第一候補で調整しています。開始10分前を目安に現地集合でお願いします。",
    checklist: ["コース内容共有", "開始10分前集合", "当日の連絡先整理"],
  },
};

const settingsSnapshot: SettingsData = {
  notifications: true,
  digest: true,
  autoShare: false,
  defaultArea: "丸の内",
  weekStart: "月曜",
  visibility: "関係者のみ",
};

const profileSnapshot: ProfileData = {
  name: "佐藤 美咲",
  role: "営業企画マネージャー",
  team: "事業戦略",
  email: "misaki.sato@digipals.example",
  phone: "090-0000-1234",
  homeArea: "渋谷",
  favoriteCuisine: "和食",
};

const planFormSnapshot: PlanFormData = {
  hosts: ["佐藤 美咲", "高橋 涼", "井上 由香", "山本 拓海", "木村 智子"],
  areas: ["丸の内", "渋谷", "恵比寿", "新宿", "銀座", "日本橋"],
  objectives: [
    "関係強化",
    "商談前の信頼形成",
    "採用候補者フォロー",
    "導入後の改善ヒアリング",
  ],
  defaultTags: ["個室", "駅近", "会話重視", "アレルギー対応"],
};

const monthTrend = [
  { label: "10月", created: 6, confirmed: 4 },
  { label: "11月", created: 7, confirmed: 5 },
  { label: "12月", created: 5, confirmed: 4 },
  { label: "1月", created: 8, confirmed: 6 },
  { label: "2月", created: 9, confirmed: 7 },
  { label: "3月", created: 11, confirmed: 8 },
];

const responseTrend = [
  { label: "月", responseRate: 68, shortlistedVenues: 3 },
  { label: "火", responseRate: 72, shortlistedVenues: 4 },
  { label: "水", responseRate: 74, shortlistedVenues: 4 },
  { label: "木", responseRate: 83, shortlistedVenues: 5 },
  { label: "金", responseRate: 79, shortlistedVenues: 3 },
];

const dateShortFormatter = new Intl.DateTimeFormat("ja-JP", {
  month: "numeric",
  day: "numeric",
  weekday: "short",
});

const dateLongFormatter = new Intl.DateTimeFormat("ja-JP", {
  year: "numeric",
  month: "long",
  day: "numeric",
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
});

export function parseDataSource(value: string | null | undefined): DataSourceMode {
  if (value === "live" || value === "demo") {
    return value;
  }

  return "auto";
}

export function formatShortDate(date: string) {
  return dateShortFormatter.format(new Date(date));
}

export function formatLongDate(date: string) {
  return dateLongFormatter.format(new Date(date));
}

export function getStatusTone(status: PlanStatus) {
  if (status === "完了") return "secondary";
  if (status === "予約待ち") return "outline";
  if (status === "候補確定") return "default";
  return "ghost";
}

export function getVenueTone(status: VenueStatus) {
  if (status === "人気") return "default";
  if (status === "要確認") return "outline";
  return "secondary";
}

export function getMemoryTone(tone: MemoryTone) {
  if (tone === "成功") return "default";
  if (tone === "改善") return "outline";
  return "secondary";
}

function delay(ms = 420) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function buildApiUrl(path: string) {
  const base = process.env.NEXT_PUBLIC_DIGIPALS_API_BASE?.replace(/\/$/, "");
  return base ? `${base}${path}` : path;
}

type ApiEnvelope<T> = {
  success: boolean;
  data: T;
  meta?: unknown;
  error?: {
    message?: string;
  };
};

type AvailabilitySummaryPayload = {
  invitedCount: number;
  respondedGuestCount: number;
  outstandingGuestCount: number;
  responseRate: number;
  summary: Array<{
    candidateDateId: string;
    label: string;
    startAt: string;
    endAt: string;
    availableCount: number;
    maybeCount: number;
    unavailableCount: number;
    responseRate: number;
  }>;
};

const DEFAULT_HOST_NAME = "山田 真由";

async function requestApi<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(buildApiUrl(path), {
    cache: "no-store",
    ...init,
    headers: {
      accept: "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const payload = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;

  if (!response.ok || !payload?.success) {
    throw new Error(payload?.error?.message ?? `HTTP ${response.status}`);
  }

  return payload.data;
}

async function requestList<T>(path: string, init?: RequestInit) {
  const response = await fetch(buildApiUrl(path), {
    cache: "no-store",
    ...init,
    headers: {
      accept: "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const payload = (await response.json().catch(() => null)) as ApiEnvelope<T[]> | null;

  if (!response.ok || !payload?.success) {
    throw new Error(payload?.error?.message ?? `HTTP ${response.status}`);
  }

  return {
    data: payload.data,
    meta: payload.meta,
  };
}

async function fetchResource<T>(
  loader: () => Promise<T>,
  fallback: T,
  source: DataSourceMode
): Promise<ApiResult<T>> {
  if (source === "demo") {
    await delay();
    return { data: fallback, isDemo: true };
  }

  try {
    return {
      data: await loader(),
      isDemo: false,
    };
  } catch (error) {
    if (source === "auto") {
      await delay();
      return { data: fallback, isDemo: true };
    }

    throw new Error(
      error instanceof Error
        ? `API からの取得に失敗しました: ${error.message}`
        : "API からの取得に失敗しました。"
    );
  }
}

async function mutateResource<TPayload>(
  path: string,
  payload: TPayload,
  source: DataSourceMode,
  fallbackMessage: string,
  options?: {
    method?: "POST" | "PATCH" | "DELETE";
    successMessage?: (data: unknown) => string;
  }
) {
  if (source === "demo") {
    await delay(360);
    return { ok: true, message: fallbackMessage, payload };
  }

  try {
    const response = await requestApi<unknown>(path, {
      method: options?.method ?? "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    return {
      ok: true,
      message: options?.successMessage?.(response) ?? fallbackMessage,
      payload: response,
    };
  } catch (error) {
    if (source === "auto") {
      await delay(360);
      return { ok: true, message: fallbackMessage, payload };
    }

    throw new Error(
      error instanceof Error
        ? `更新に失敗しました: ${error.message}`
        : "更新に失敗しました。"
    );
  }
}

function getPlanById(planId: string) {
  return planCollection.find((plan) => plan.id === planId) ?? null;
}

function getRecommendedVenues(planId: string) {
  return venueCollection.filter((venue) => venue.assignedPlanIds.includes(planId));
}

function buildDashboardFallback(): DashboardData {
  const activePlans = planCollection.filter((plan) => plan.status !== "完了");
  const pendingResponses = planCollection.reduce(
    (total, plan) => total + Math.max(plan.guestCount - plan.respondedCount, 0),
    0
  );
  const availableVenues = venueCollection.filter(
    (venue) => venue.status !== "要確認"
  ).length;

  return {
    kpis: [
      {
        id: "active-plans",
        label: "進行中の計画",
        value: `${activePlans.length}件`,
        delta: "+2",
        note: "今週開始した新規計画を含む",
      },
      {
        id: "pending-answers",
        label: "回答待ち",
        value: `${pendingResponses}名`,
        delta: "-3",
        note: "前週比で未回答が減少",
      },
      {
        id: "candidate-venues",
        label: "比較可能な店候補",
        value: `${availableVenues}店`,
        delta: "+1",
        note: "空席確認済みの候補のみ",
      },
      {
        id: "memories",
        label: "会食メモ",
        value: `${memoryCollection.length}件`,
        delta: "+1",
        note: "今月の再訪候補メモを含む",
      },
    ],
    monthlyTrend: monthTrend,
    responseTrend,
    recentPlans: activePlans.slice(0, 3),
    alerts: [
      "丸の内エリアの候補店は木曜夜に埋まりやすい傾向です。",
      "大人数会食では駅集合案内を先行共有すると遅延が減ります。",
      "採用会食では半個室かつ低騒音の店が継続して高評価です。",
    ],
  };
}

function formatBudgetPerPerson(value: number) {
  return `${value.toLocaleString("ja-JP")}円 / 人`;
}

function formatBudgetRange(min: number, max: number) {
  return `${min.toLocaleString("ja-JP")}円〜${max.toLocaleString("ja-JP")}円`;
}

function mapPlanStatus(status: string): PlanStatus {
  if (status === "venue_shortlist") {
    return "候補確定";
  }

  if (status === "awaiting_reservation") {
    return "予約待ち";
  }

  if (status === "confirmed" || status === "completed") {
    return "完了";
  }

  return "調整中";
}

function mapVenueStatus(status: string): VenueStatus {
  if (status === "selected" || status === "reserve_intent") {
    return "人気";
  }

  if (status === "suggested" || status === "shortlisted" || status === "confirmed") {
    return "空席多め";
  }

  return "要確認";
}

function mapMemoryToneFromSummary(summary: string): MemoryTone {
  if (summary.includes("改善") || summary.includes("見直し")) {
    return "改善";
  }

  if (summary.includes("次回") || summary.includes("再訪")) {
    return "再訪候補";
  }

  return "成功";
}

function estimateTravelMinutes(value: string) {
  return (value.split("").reduce((total, character) => total + character.charCodeAt(0), 0) % 6) + 3;
}

function buildPlanNextAction(plan: LivePlanSummary) {
  switch (plan.status) {
    case "draft":
      return "候補日を登録して共有準備を進める";
    case "collecting_availability":
      return "未回答メンバーへの催促と候補日の絞り込み";
    case "venue_shortlist":
      return "店候補の優先順位を確定する";
    case "awaiting_reservation":
      return "予約確定と参加者への共有を完了する";
    case "confirmed":
      return "最終案内と支払いリンクを共有する";
    case "completed":
      return "会食メモを次回計画へ反映する";
    default:
      return "次の会食準備を整理する";
  }
}

function mapPlanSummaryToItem(plan: LivePlanSummary, hostName = DEFAULT_HOST_NAME): PlanListItem {
  return {
    id: plan.id,
    title: plan.title,
    host: hostName,
    company: plan.meetupTheme,
    status: mapPlanStatus(plan.status),
    scheduledDate: plan.eventStartAt ?? plan.responseDeadlineAt,
    area: plan.area,
    budget: formatBudgetPerPerson(plan.budgetPerPersonJpy),
    guestCount: plan.targetGuestCount,
    respondedCount: Math.max(plan.currentGuestCount, 0),
    candidateCount: Math.max(plan.candidateCount, plan.venueCount),
    objective: plan.description,
    nextAction: buildPlanNextAction(plan),
    updatedAt: plan.updatedAt,
  };
}

function mapVenueSummaryToVenue(venue: LiveVenueSummary, assignedPlanIds: string[]): Venue {
  const highlights = [
    venue.privateRoomAvailable ? "個室あり" : "テーブル席中心",
    venue.drinkingPlanAvailable ? "飲み放題相談可" : "コース中心",
    venue.nearestStation ? `${venue.nearestStation} 駅圏内` : "移動しやすい導線",
  ];

  return {
    id: venue.id,
    name: venue.name,
    area: venue.area,
    category: venue.cuisineCategory,
    score: Math.round(venue.rating * 10),
    travelMinutes: estimateTravelMinutes(venue.id),
    budgetPerPerson: formatBudgetRange(venue.budgetMinJpy, venue.budgetMaxJpy),
    status: mapVenueStatus(venue.status),
    fit:
      venue.note ??
      `${venue.area}で会話しやすい店候補として整理しています。`,
    highlights,
    assignedPlanIds,
  };
}

function buildTimeline(detail: LivePlanDetail) {
  const candidateTimeline = detail.candidateDates.map((candidateDate) => ({
    label: formatShortDate(candidateDate.start_at),
    detail: `${candidateDate.label} の候補枠を確認`,
  }));
  const reminderTimeline = detail.reminders.map((reminder) => ({
    label: formatShortDate(reminder.scheduled_for),
    detail: `${reminder.reminder_type} を送る予定`,
  }));
  const fallbackTimeline = planTimelineMap[detail.id] ?? [
    { label: "今週", detail: "参加可否を集めて候補日を一本化する" },
    { label: "来週", detail: "店候補の優先順位を整える" },
  ];

  return [...candidateTimeline, ...reminderTimeline].slice(0, 4).concat(
    candidateTimeline.length + reminderTimeline.length > 0 ? [] : fallbackTimeline,
  );
}

function buildAgenda(detail: LivePlanDetail) {
  return planAgendaMap[detail.id] ?? [
    `${detail.meetupTheme}の目的確認`,
    "参加者の期待値をすり合わせる",
    "次のアクションを明確にする",
  ];
}

function buildWatchouts(detail: LivePlanDetail, availability: AvailabilitySummaryPayload) {
  const watchouts = [...(planWatchoutsMap[detail.id] ?? [])];

  if (availability.outstandingGuestCount > 0) {
    watchouts.push(`未回答が${availability.outstandingGuestCount}名残っています。`);
  }

  if (!detail.selectedVenue && detail.venues.length === 0) {
    watchouts.push("店候補が未登録です。候補店の追加が必要です。");
  }

  if (watchouts.length === 0) {
    watchouts.push("当日の連絡先と集合導線を最終確認してください。");
  }

  return watchouts.slice(0, 3);
}

function latestGuestResponses(responses: AvailabilityResponseRow[]) {
  const latest = new Map<string, AvailabilityResponseRow[]>();

  for (const response of responses) {
    const key = response.guest_email ?? response.guest_name;
    const existing = latest.get(key) ?? [];
    latest.set(key, [...existing, response]);
  }

  return latest;
}

function buildParticipants(
  consents: AvailabilityConsentRow[],
  responses: AvailabilityResponseRow[]
): Participant[] {
  const groupedResponses = latestGuestResponses(responses);
  const participantMapLive = new Map<string, Participant>();

  for (const consent of consents) {
    const key = consent.guest_email ?? consent.guest_name;
    participantMapLive.set(key, {
      id: key,
      name: consent.guest_name,
      team: "参加者",
      response: consent.consent_status === "pending" ? "未回答" : "再調整",
      preferredArea: "未設定",
      note: consent.note ?? "共有リンクの回答待ちです。",
      updatedAt: consent.consented_at ?? consent.created_at,
    });
  }

  for (const [key, guestResponses] of groupedResponses.entries()) {
    const latestResponse = [...guestResponses].sort((left, right) =>
      right.responded_at.localeCompare(left.responded_at),
    )[0];
    const responseStatus = guestResponses.some((row) => row.response_status === "available")
      ? "参加可"
      : guestResponses.some((row) => row.response_status === "maybe")
        ? "再調整"
        : "未回答";
    const existing = participantMapLive.get(key);

    participantMapLive.set(key, {
      id: key,
      name: latestResponse.guest_name,
      team: existing?.team ?? "参加者",
      response: responseStatus,
      preferredArea: existing?.preferredArea ?? "候補日優先",
      note: latestResponse.note ?? existing?.note ?? "候補日への回答を受け取りました。",
      updatedAt: latestResponse.responded_at,
    });
  }

  return [...participantMapLive.values()].sort((left, right) =>
    right.updatedAt.localeCompare(left.updatedAt),
  );
}

function extractProfileField(bio: string | null | undefined, label: string, fallback: string) {
  if (!bio) {
    return fallback;
  }

  const matched = bio.match(new RegExp(`${label}:\\s*([^\\n]+)`));
  return matched?.[1]?.trim() || fallback;
}

async function loadAllPlans() {
  return requestList<LivePlanSummary>("/api/plans?page=1&pageSize=100");
}

async function loadPlanRuntime(planId: string) {
  const [detail, availability, consents, responses] = await Promise.all([
    requestApi<LivePlanDetail>(`/api/plans/${planId}`),
    requestApi<AvailabilitySummaryPayload>(`/api/plans/${planId}/availability-summary`),
    requestList<AvailabilityConsentRow>(
      `/api/plans/${planId}/availability-consents?page=1&pageSize=100`,
    ),
    requestList<AvailabilityResponseRow>(
      `/api/plans/${planId}/availability-responses?page=1&pageSize=100`,
    ),
  ]);

  return {
    detail,
    availability,
    consents: consents.data,
    responses: responses.data,
  };
}

export function getPlans(source: DataSourceMode) {
  return fetchResource(async () => {
    const [plansResult, profile] = await Promise.all([
      loadAllPlans(),
      requestApi<ProfileRow>("/api/profile"),
    ]);

    return plansResult.data.map((plan) =>
      mapPlanSummaryToItem(plan, profile.display_name || DEFAULT_HOST_NAME),
    );
  }, planCollection, source);
}

export function getDashboard(source: DataSourceMode) {
  return fetchResource(async () => {
    const [summary, activity, plansResult, profile] = await Promise.all([
      requestApi<DashboardSummary>("/api/dashboard/summary"),
      requestList<DashboardActivityItem>("/api/dashboard/activity?page=1&pageSize=5"),
      loadAllPlans(),
      requestApi<ProfileRow>("/api/profile"),
    ]);
    const mappedPlans = plansResult.data.map((plan) =>
      mapPlanSummaryToItem(plan, profile.display_name || DEFAULT_HOST_NAME),
    );

    const monthlyTrend = plansResult.data.reduce<DashboardData["monthlyTrend"]>((rows, plan) => {
      const label = new Intl.DateTimeFormat("ja-JP", { month: "numeric" }).format(
        new Date(plan.createdAt),
      );
      const existing = rows.find((row) => row.label === `${label}月`);

      if (existing) {
        existing.created += 1;
        if (plan.status === "confirmed" || plan.status === "completed") {
          existing.confirmed += 1;
        }
      } else {
        rows.push({
          label: `${label}月`,
          created: 1,
          confirmed:
            plan.status === "confirmed" || plan.status === "completed" ? 1 : 0,
        });
      }

      return rows;
    }, []);

    const responseTrend = ["日", "月", "火", "水", "木", "金", "土"].map((weekday) => {
      const weekdayPlans = plansResult.data.filter((plan) => {
        const baseDate = plan.eventStartAt ?? plan.responseDeadlineAt;
        return new Intl.DateTimeFormat("ja-JP", { weekday: "short" }).format(
          new Date(baseDate),
        ) === weekday;
      });

      const averageResponseRate =
        weekdayPlans.length === 0
          ? 0
          : Math.round(
              weekdayPlans.reduce((total, plan) => total + plan.availabilityRate, 0) /
                weekdayPlans.length,
            );

      const averageVenues =
        weekdayPlans.length === 0
          ? 0
          : Math.round(
              weekdayPlans.reduce((total, plan) => total + plan.venueCount, 0) /
                weekdayPlans.length,
            );

      return {
        label: weekday,
        responseRate: averageResponseRate,
        shortlistedVenues: averageVenues,
      };
    });

    return {
      kpis: [
        {
          id: "plans",
          label: "進行中の計画",
          value: `${summary.totals.plans}件`,
          delta: `${summary.totals.upcoming}件予定`,
          note: "会食計画の総数です。",
        },
        {
          id: "availability",
          label: "回答率",
          value: `${summary.availability.responseRate}%`,
          delta: `${summary.availability.outstandingGuestCount}名待ち`,
          note: "未回答者の回収状況です。",
        },
        {
          id: "budget",
          label: "平均予算",
          value: `${summary.budgets.averagePerPersonJpy.toLocaleString("ja-JP")}円`,
          delta: `${summary.budgets.projectedTotalJpy.toLocaleString("ja-JP")}円`,
          note: "一人あたりの平均予算です。",
        },
        {
          id: "confirmed",
          label: "完了済み",
          value: `${summary.totals.confirmed + summary.totals.completed}件`,
          delta: summary.nextPlan?.title ?? "次の会食を準備中",
          note: "確定済みと完了済みを含みます。",
        },
      ],
      monthlyTrend: monthlyTrend.length > 0 ? monthlyTrend : monthTrend,
      responseTrend,
      recentPlans: mappedPlans.slice(0, 3),
      alerts:
        activity.data.map((item) => item.description).slice(0, 3).length > 0
          ? activity.data.map((item) => item.description).slice(0, 3)
          : buildDashboardFallback().alerts,
    };
  }, buildDashboardFallback(), source);
}

export function getPlanDetail(planId: string, source: DataSourceMode) {
  const fallbackPlan = getPlanById(planId);
  const fallback: PlanDetailData | null = fallbackPlan
    ? {
        plan: fallbackPlan,
        participants: participantMap[planId] ?? [],
        agenda: planAgendaMap[planId] ?? ["目的の確認", "近況共有", "次の打ち手の相談"],
        watchouts: planWatchoutsMap[planId] ?? ["当日の連絡体制を確認"],
        timeline: planTimelineMap[planId] ?? [
          { label: "今週", detail: "参加可否の最終回収" },
          { label: "来週", detail: "候補店の優先順位確定" },
        ],
        recommendedVenues: getRecommendedVenues(planId),
      }
    : null;

  return fetchResource(async () => {
    const [runtime, profile] = await Promise.all([
      loadPlanRuntime(planId),
      requestApi<ProfileRow>("/api/profile"),
    ]);

    return {
      plan: mapPlanSummaryToItem(runtime.detail, profile.display_name || DEFAULT_HOST_NAME),
      participants: buildParticipants(runtime.consents, runtime.responses),
      agenda: buildAgenda(runtime.detail),
      watchouts: buildWatchouts(runtime.detail, runtime.availability),
      timeline: buildTimeline(runtime.detail),
      recommendedVenues: runtime.detail.venues.map((venue) =>
        mapVenueSummaryToVenue(venue, [runtime.detail.id]),
      ),
    };
  }, fallback, source);
}

export function getPlanFormData(source: DataSourceMode) {
  return fetchResource(async () => {
    const [profile, settings] = await Promise.all([
      requestApi<ProfileRow>("/api/profile"),
      requestApi<UserSettingsRow>("/api/settings"),
    ]);

    return {
      hosts: [profile.display_name, ...planFormSnapshot.hosts].filter(
        (value, index, list) => Boolean(value) && list.indexOf(value) === index,
      ),
      areas:
        settings.preferred_areas.length > 0
          ? settings.preferred_areas
          : planFormSnapshot.areas,
      objectives: planFormSnapshot.objectives,
      defaultTags: planFormSnapshot.defaultTags,
    };
  }, planFormSnapshot, source);
}

export function getAvailability(planId: string, source: DataSourceMode) {
  return fetchResource(async () => {
    const [runtime, profile] = await Promise.all([
      loadPlanRuntime(planId),
      requestApi<ProfileRow>("/api/profile"),
    ]);

    return {
      plan: mapPlanSummaryToItem(runtime.detail, profile.display_name || DEFAULT_HOST_NAME),
      slots: runtime.availability.summary.map((slot) => ({
        label: slot.label,
        available: slot.availableCount,
        tentative: slot.maybeCount,
        declined: slot.unavailableCount,
      })),
      participants: buildParticipants(runtime.consents, runtime.responses),
      summary: {
        responseRate: runtime.availability.responseRate,
        bestSlot:
          runtime.availability.summary[0]?.label ??
          "候補日を追加すると比較できます。",
        undecided: runtime.availability.outstandingGuestCount,
      },
    };
  }, availabilityMap[planId] ?? null, source);
}

export function getVenues(source: DataSourceMode) {
  return fetchResource(async () => {
    const plansResult = await loadAllPlans();
    const details = await Promise.all(
      plansResult.data.map((plan) => requestApi<LivePlanDetail>(`/api/plans/${plan.id}`)),
    );
    const venueMap = new Map<string, Venue>();

    for (const detail of details) {
      for (const venue of detail.venues) {
        const existing = venueMap.get(venue.id);

        if (existing) {
          existing.assignedPlanIds = Array.from(
            new Set([...existing.assignedPlanIds, detail.id]),
          );
          continue;
        }

        venueMap.set(venue.id, mapVenueSummaryToVenue(venue, [detail.id]));
      }
    }

    return [...venueMap.values()].sort((left, right) => right.score - left.score);
  }, venueCollection, source);
}

export function getReservation(planId: string, source: DataSourceMode) {
  return fetchResource(async () => {
    const [detail, profile] = await Promise.all([
      requestApi<LivePlanDetail>(`/api/plans/${planId}`),
      requestApi<ProfileRow>("/api/profile"),
    ]);
    const plan = mapPlanSummaryToItem(detail, profile.display_name || DEFAULT_HOST_NAME);
    const venue = detail.selectedVenue
      ? mapVenueSummaryToVenue(detail.selectedVenue, [detail.id])
      : detail.venues[0]
        ? mapVenueSummaryToVenue(detail.venues[0], [detail.id])
        : null;

    return {
      plan,
      venue,
      shareTargets: ["参加者", "社内関係者", "会場担当"],
      status: detail.finalShareUrl
        ? "最終案内の更新待ち"
        : detail.status === "confirmed"
          ? "予約確定済み"
          : "共有文面の確認待ち",
      draftMessage:
        `${plan.title} の会食について、${venue?.name ?? "候補会場"}で準備を進めています。` +
        `開始は ${formatLongDate(plan.scheduledDate)} を予定しています。`,
      checklist: [
        "会場担当へ人数とアレルギー情報を伝える",
        "参加者へ開始時刻と集合場所を共有する",
        "支払いリンクまたは当日精算方法を確認する",
      ],
    };
  }, reservationMap[planId] ?? null, source);
}

export function getMemories(source: DataSourceMode) {
  return fetchResource(async () => {
    const plansResult = await loadAllPlans();
    const details = await Promise.all(
      plansResult.data.map((plan) => requestApi<LivePlanDetail>(`/api/plans/${plan.id}`)),
    );

    return details
      .flatMap((detail) =>
        detail.memories.map((memory) => ({
          id: memory.id,
          title: memory.title,
          planId: detail.id,
          planTitle: detail.title,
          date: memory.created_at,
          author: DEFAULT_HOST_NAME,
          tone: mapMemoryToneFromSummary(memory.summary),
          summary: memory.summary,
          takeaways:
            memory.summary.split("。").filter(Boolean).slice(0, 3).length > 0
              ? memory.summary.split("。").filter(Boolean).slice(0, 3)
              : ["次回の会食準備に使える学びを整理する"],
          tags: [detail.meetupTheme, detail.area, detail.neighborhood].filter(Boolean),
        })),
      )
      .sort((left, right) => right.date.localeCompare(left.date));
  }, memoryCollection, source);
}

export function getSettings(source: DataSourceMode) {
  return fetchResource(async () => {
    const settings = await requestApi<UserSettingsRow>("/api/settings");

    return {
      notifications: settings.notifications_email,
      digest: settings.notifications_line,
      autoShare: settingsSnapshot.autoShare,
      defaultArea: settings.preferred_areas[0] ?? settingsSnapshot.defaultArea,
      weekStart: settingsSnapshot.weekStart,
      visibility: settingsSnapshot.visibility,
    };
  }, settingsSnapshot, source);
}

export function getProfile(source: DataSourceMode) {
  return fetchResource(async () => {
    const profile = await requestApi<ProfileRow>("/api/profile");

    return {
      name: profile.display_name,
      role: profile.role_title,
      team: profile.team_name,
      email: profile.email,
      phone: extractProfileField(profile.bio, "電話番号", profileSnapshot.phone),
      homeArea: profile.home_area,
      favoriteCuisine: extractProfileField(
        profile.bio,
        "よく選ぶ料理",
        profileSnapshot.favoriteCuisine,
      ),
    };
  }, profileSnapshot, source);
}

export function savePlanDraft(
  payload: Record<string, unknown>,
  source: DataSourceMode
) {
  const values = payload as {
    title: string;
    area: string;
    scheduledDate: string;
    startTime: string;
    budget: string;
    guestCount: number;
    objective: string;
    note: string;
    focusTag: string;
  };
  const budgetPerPersonJpy = Number(values.budget.replace(/[^\d]/g, "")) || 8000;

  return mutateResource(
    "/api/plans",
    {
      title: values.title,
      description: values.note,
      meetupTheme: values.objective,
      area: values.area,
      neighborhood: values.area,
      budgetPerPersonJpy,
      targetGuestCount: values.guestCount,
      currentGuestCount: 0,
      responseDeadlineAt: `${values.scheduledDate}T${values.startTime}:00+09:00`,
      visibility: "private",
      templateLabel: values.focusTag,
      status: "draft",
    },
    source,
    "計画案を保存しました。"
  );
}

export function duplicatePlan(planId: string, source: DataSourceMode) {
  return mutateResource(
    `/api/plans/${planId}/reuse-template`,
    {},
    source,
    "計画を複製しました。"
  );
}

export function nudgeAvailability(planId: string, source: DataSourceMode) {
  return mutateResource(
    `/api/plans/${planId}/reminders`,
    {
      reminderType: "availability_nudge",
      channel: "line",
      scheduledFor: new Date().toISOString(),
      audienceCount: 1,
      message: "候補日への回答をお願いするリマインドです。",
    },
    source,
    "未回答メンバーへ催促を送信しました。"
  );
}

export async function advancePlanStage(planId: string, source: DataSourceMode) {
  if (source === "demo") {
    await delay(360);
    return { ok: true, message: "進行ステータスを更新しました。", payload: { planId } };
  }

  try {
    const detail = await requestApi<LivePlanDetail>(`/api/plans/${planId}`);
    const nextStatus =
      detail.status === "draft" || detail.status === "collecting_availability"
        ? "venue_shortlist"
        : detail.status === "venue_shortlist"
          ? "awaiting_reservation"
          : detail.status === "awaiting_reservation"
            ? "confirmed"
            : "completed";

    return mutateResource(
      `/api/plans/${planId}`,
      { status: nextStatus },
      source,
      "進行ステータスを更新しました。",
      { method: "PATCH" }
    );
  } catch (error) {
    if (source === "auto") {
      await delay(360);
      return { ok: true, message: "進行ステータスを更新しました。", payload: { planId } };
    }

    throw error;
  }
}

export function shortlistVenue(venue: Venue, source: DataSourceMode) {
  const planId = venue.assignedPlanIds[0];

  if (!planId) {
    return mutateResource(
      "/api/analytics/events",
      {
        eventName: "venue_shortlist_missing_plan",
        source: "ui",
        payload: { venueId: venue.id },
      },
      source,
      "店候補に追加しました。"
    );
  }

  return mutateResource(
    `/api/plans/${planId}/venues/${venue.id}/select`,
    {},
    source,
    "店候補に追加しました。"
  );
}

export function shareReservation(
  planId: string,
  payload: Record<string, unknown>,
  source: DataSourceMode
) {
  return mutateResource(
    `/api/plans/${planId}/share-final`,
    { message: payload.message },
    source,
    "共有メッセージを送信しました。"
  );
}

export function saveSettings(
  payload: Record<string, unknown>,
  source: DataSourceMode
) {
  const values = payload as SettingsData;

  return mutateResource(
    "/api/settings",
    {
      notificationsEmail: values.notifications,
      notificationsLine: values.digest,
      preferredAreas: [values.defaultArea],
      timezone: "Asia/Tokyo",
    },
    source,
    "設定を更新しました。",
    { method: "PATCH" }
  );
}

export function saveProfile(
  payload: Record<string, unknown>,
  source: DataSourceMode
) {
  const values = payload as ProfileData;

  return mutateResource(
    "/api/profile",
    {
      displayName: values.name,
      roleTitle: values.role,
      teamName: values.team,
      email: values.email,
      homeArea: values.homeArea,
      preferredStation: values.homeArea,
      bio: `電話番号: ${values.phone}\nよく選ぶ料理: ${values.favoriteCuisine}\n補足: 会食運営の基本情報を更新しました。`,
    },
    source,
    "プロフィールを更新しました。",
    { method: "PATCH" }
  );
}

export function highlightMemory(memoryId: string, source: DataSourceMode) {
  return mutateResource(
    "/api/analytics/events",
    {
      eventName: "memory_highlighted",
      source: "ui",
      payload: { memoryId },
    },
    source,
    "会食メモをハイライトに保存しました。"
  );
}
