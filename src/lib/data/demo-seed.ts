import {
  PRIMARY_PROFILE_ID,
  PRIMARY_SETTINGS_ID,
} from "@/lib/constants";
import type {
  ActivityRow,
  AnalyticsEventRow,
  AvailabilityConsentRow,
  AvailabilityResponseRow,
  CandidateDateRow,
  DigipalsSnapshot,
  MemoryRow,
  PlanRow,
  ProfileRow,
  ReminderRow,
  ReservationRow,
  UserSettingsRow,
  VenueRow,
} from "@/lib/types/digipals";

const BASE_TIME = new Date("2026-02-01T00:00:00+09:00").getTime();
const DAY = 24 * 60 * 60 * 1000;

function demoId(sequence: number) {
  return `00000000-0000-0000-0000-${String(sequence).padStart(12, "0")}`;
}

function atDay(offsetDays: number, hour: number, minute = 0) {
  return new Date(
    BASE_TIME + offsetDays * DAY + hour * 60 * 60 * 1000 + minute * 60 * 1000,
  ).toISOString();
}

const profile: ProfileRow = {
  id: PRIMARY_PROFILE_ID,
  display_name: "山田 真由",
  email: "mayu.yamada@digipals.jp",
  team_name: "Digipals Japan",
  role_title: "Meetup Program Manager",
  home_area: "渋谷区",
  preferred_station: "渋谷駅",
  bio: "東京エリアの少人数ミートアップを企画し、日程調整から会場選定までを一貫して担当しています。",
  avatar_url: null,
  created_at: atDay(-35, 9),
  updated_at: atDay(-2, 18, 30),
};

const settings: UserSettingsRow = {
  id: PRIMARY_SETTINGS_ID,
  profile_id: PRIMARY_PROFILE_ID,
  default_guest_size: 8,
  default_budget_jpy: 6500,
  preferred_areas: ["渋谷", "恵比寿", "丸の内", "品川"],
  default_reminder_hours: [72, 24],
  notifications_email: true,
  notifications_line: true,
  timezone: "Asia/Tokyo",
  created_at: atDay(-35, 9, 30),
  updated_at: atDay(-3, 17, 15),
};

const planBlueprints = [
  {
    title: "渋谷プロダクト交流ディナー",
    description:
      "Digipals Japan のプロダクト担当者を集めた月例ディナー。近況共有と次回 LT テーマのすり合わせを行う。",
    meetupTheme: "プロダクト",
    area: "渋谷",
    neighborhood: "神南",
    status: "collecting_availability",
    budget: 6800,
    targetGuestCount: 8,
    currentGuestCount: 6,
    createdOffset: -34,
    eventOffset: 12,
    venueIndexes: [0, 1],
    templateLabel: "月例交流会",
  },
  {
    title: "恵比寿デザインリーダー会",
    description:
      "デザインマネージャーと PM が集まり、採用広報の事例共有をする少人数ディナー。",
    meetupTheme: "デザイン",
    area: "恵比寿",
    neighborhood: "恵比寿南",
    status: "venue_shortlist",
    budget: 7500,
    targetGuestCount: 6,
    currentGuestCount: 5,
    createdOffset: -31,
    eventOffset: 16,
    venueIndexes: [2, 3],
    templateLabel: "リーダー会",
  },
  {
    title: "品川BizOps朝食会",
    description:
      "BizOps メンバー向けの朝食会。KPI 共有と Q2 の部門横断施策を話す。",
    meetupTheme: "BizOps",
    area: "品川",
    neighborhood: "港南",
    status: "draft",
    budget: 3800,
    targetGuestCount: 5,
    currentGuestCount: 2,
    createdOffset: -28,
    eventOffset: 20,
    venueIndexes: [4, 5],
    templateLabel: "朝食会",
  },
  {
    title: "日本橋AI活用ラウンドテーブル",
    description:
      "社内 AI 活用をテーマに、業務自動化の成功例を持ち寄るディスカッション形式の会。",
    meetupTheme: "AI活用",
    area: "日本橋",
    neighborhood: "室町",
    status: "confirmed",
    budget: 8200,
    targetGuestCount: 10,
    currentGuestCount: 9,
    createdOffset: -25,
    eventOffset: 8,
    venueIndexes: [6, 7],
    templateLabel: "ラウンドテーブル",
  },
  {
    title: "新宿コミュニティ運営勉強会",
    description:
      "コミュニティマネージャー同士でイベント設計の型を比較する勉強会後の懇親会。",
    meetupTheme: "コミュニティ運営",
    area: "新宿",
    neighborhood: "新宿三丁目",
    status: "completed",
    budget: 6000,
    targetGuestCount: 12,
    currentGuestCount: 11,
    createdOffset: -22,
    eventOffset: 5,
    venueIndexes: [8, 9],
    templateLabel: "勉強会懇親会",
  },
  {
    title: "丸の内SaaS事業開発ランチ",
    description:
      "事業開発責任者の情報交換ランチ。パートナーセールスとイベント共催の実務を詰める。",
    meetupTheme: "事業開発",
    area: "丸の内",
    neighborhood: "丸の内",
    status: "awaiting_reservation",
    budget: 5200,
    targetGuestCount: 7,
    currentGuestCount: 6,
    createdOffset: -18,
    eventOffset: 14,
    venueIndexes: [10, 11],
    templateLabel: "ランチ会",
  },
  {
    title: "神田エンジニアもくもく懇親会",
    description:
      "もくもく会後に軽く食事をしながら、採用候補者向けに開発文化を共有する場。",
    meetupTheme: "エンジニアリング",
    area: "神田",
    neighborhood: "内神田",
    status: "collecting_availability",
    budget: 5500,
    targetGuestCount: 9,
    currentGuestCount: 7,
    createdOffset: -15,
    eventOffset: 18,
    venueIndexes: [12, 13],
    templateLabel: "もくもく会",
  },
  {
    title: "赤坂プロダクトマーケ夜会",
    description:
      "PMM と営業企画が集まり、イベント起点のリード獲得施策をディナー形式で議論する。",
    meetupTheme: "プロダクトマーケ",
    area: "赤坂",
    neighborhood: "赤坂",
    status: "venue_shortlist",
    budget: 7800,
    targetGuestCount: 8,
    currentGuestCount: 6,
    createdOffset: -12,
    eventOffset: 21,
    venueIndexes: [14, 15],
    templateLabel: "夜会",
  },
  {
    title: "代々木スタートアップ採用交流会",
    description:
      "採用責任者と人事企画が集まり、カジュアル面談からオファーまでの歩留まり改善を話す。",
    meetupTheme: "採用",
    area: "代々木",
    neighborhood: "千駄ヶ谷",
    status: "confirmed",
    budget: 6400,
    targetGuestCount: 10,
    currentGuestCount: 9,
    createdOffset: -9,
    eventOffset: 11,
    venueIndexes: [16, 17],
    templateLabel: "採用交流会",
  },
  {
    title: "虎ノ門ファウンダー少人数会",
    description:
      "シリーズA前後の起業家を集めた少人数ディナー。海外展開と採用の両立をテーマにする。",
    meetupTheme: "ファウンダー",
    area: "虎ノ門",
    neighborhood: "虎ノ門",
    status: "completed",
    budget: 9800,
    targetGuestCount: 6,
    currentGuestCount: 6,
    createdOffset: -6,
    eventOffset: 3,
    venueIndexes: [18, 19],
    templateLabel: "ファウンダー会",
  },
  {
    title: "池袋コミュニティ立ち上げ会",
    description:
      "新規コミュニティ立ち上げ担当者のキックオフ。会の型や告知導線を擦り合わせる。",
    meetupTheme: "コミュニティ立ち上げ",
    area: "池袋",
    neighborhood: "南池袋",
    status: "draft",
    budget: 4800,
    targetGuestCount: 8,
    currentGuestCount: 3,
    createdOffset: -3,
    eventOffset: 26,
    venueIndexes: [20, 21],
    templateLabel: "キックオフ",
  },
  {
    title: "上野ものづくりMeetup懇親会",
    description:
      "ハードウェアと SaaS の横断交流会。展示の振り返りと次回テーマ候補を議論する。",
    meetupTheme: "ものづくり",
    area: "上野",
    neighborhood: "東上野",
    status: "collecting_availability",
    budget: 6200,
    targetGuestCount: 9,
    currentGuestCount: 7,
    createdOffset: 0,
    eventOffset: 30,
    venueIndexes: [22, 23],
    templateLabel: "展示会懇親会",
  },
] as const;

const venueCatalog = [
  {
    name: "THE THEATRE TABLE",
    area: "渋谷",
    nearestStation: "渋谷駅",
    address: "東京都渋谷区神南1-12-16 渋谷シアタービル 11F",
    cuisineCategory: "イタリアン",
    budgetMinJpy: 6000,
    budgetMaxJpy: 8500,
    capacityMin: 4,
    capacityMax: 14,
    privateRoomAvailable: true,
    drinkingPlanAvailable: true,
    reservationPhone: "03-5459-8631",
    websiteUrl: "https://thetheatretable.com",
    rating: 4.4,
    note: "窓際席は会話しやすく、6〜8名会で使いやすい。",
  },
  {
    name: "347CAFE&LOUNGE",
    area: "渋谷",
    nearestStation: "渋谷駅",
    address: "東京都渋谷区渋谷1-23-16 cocoti 3F",
    cuisineCategory: "カフェダイニング",
    budgetMinJpy: 5200,
    budgetMaxJpy: 7200,
    capacityMin: 4,
    capacityMax: 12,
    privateRoomAvailable: false,
    drinkingPlanAvailable: true,
    reservationPhone: "03-5766-3798",
    websiteUrl: "https://www.347cafe.com",
    rating: 4.1,
    note: "早い時間なら落ち着いたテーブル確保がしやすい。",
  },
  {
    name: "KICHIRI 恵比寿",
    area: "恵比寿",
    nearestStation: "恵比寿駅",
    address: "東京都渋谷区恵比寿1-8-12 キュープラザ恵比寿 6F",
    cuisineCategory: "創作和食",
    budgetMinJpy: 6500,
    budgetMaxJpy: 7800,
    capacityMin: 4,
    capacityMax: 16,
    privateRoomAvailable: true,
    drinkingPlanAvailable: true,
    reservationPhone: "03-5793-7557",
    websiteUrl: "https://www.kichiri.co.jp",
    rating: 4.2,
    note: "個室優先で予約しやすく、役職者会にも向く。",
  },
  {
    name: "MEDUSA",
    area: "恵比寿",
    nearestStation: "恵比寿駅",
    address: "東京都渋谷区恵比寿1-8-12 EBIS Q PLAZA B1F",
    cuisineCategory: "イタリアン",
    budgetMinJpy: 7000,
    budgetMaxJpy: 9000,
    capacityMin: 2,
    capacityMax: 10,
    privateRoomAvailable: true,
    drinkingPlanAvailable: true,
    reservationPhone: "03-6408-6688",
    websiteUrl: "https://www.bagus-99.com/medusa",
    rating: 4.3,
    note: "半個室の落ち着きがあり、1対1の会話もやりやすい。",
  },
  {
    name: "アロハテーブル 大崎",
    area: "品川",
    nearestStation: "大崎駅",
    address: "東京都品川区北品川5-5-15 大崎ブライトコア 1F",
    cuisineCategory: "ハワイアン",
    budgetMinJpy: 3200,
    budgetMaxJpy: 4500,
    capacityMin: 3,
    capacityMax: 8,
    privateRoomAvailable: false,
    drinkingPlanAvailable: false,
    reservationPhone: "03-6277-2564",
    websiteUrl: "https://www.alohatable.com",
    rating: 4.0,
    note: "朝の打ち合わせ後にそのまま使いやすい軽食中心の構成。",
  },
  {
    name: "CAFE&HALL ours",
    area: "品川",
    nearestStation: "品川駅",
    address: "東京都港区港南2-4-7 石橋ビル 1F",
    cuisineCategory: "カフェ",
    budgetMinJpy: 2800,
    budgetMaxJpy: 4200,
    capacityMin: 4,
    capacityMax: 12,
    privateRoomAvailable: false,
    drinkingPlanAvailable: false,
    reservationPhone: "03-6712-5180",
    websiteUrl: "https://ourscafe.jp",
    rating: 3.9,
    note: "朝会やランチ会に向く静かな席あり。",
  },
  {
    name: "ニホンバシ イチノイチノイチ",
    area: "日本橋",
    nearestStation: "日本橋駅",
    address: "東京都中央区日本橋1-1-1 国分ビルディング 1F",
    cuisineCategory: "和食",
    budgetMinJpy: 7000,
    budgetMaxJpy: 9200,
    capacityMin: 4,
    capacityMax: 20,
    privateRoomAvailable: true,
    drinkingPlanAvailable: true,
    reservationPhone: "03-3516-3111",
    websiteUrl: "https://www.dd-holdings.jp/shops/ichinoichi",
    rating: 4.5,
    note: "会食利用が多く、名刺交換しやすい導線。",
  },
  {
    name: "鳥どり 日本橋店",
    area: "日本橋",
    nearestStation: "三越前駅",
    address: "東京都中央区日本橋室町2-4-3 YUITO 3F",
    cuisineCategory: "鶏料理",
    budgetMinJpy: 5800,
    budgetMaxJpy: 7600,
    capacityMin: 4,
    capacityMax: 14,
    privateRoomAvailable: true,
    drinkingPlanAvailable: true,
    reservationPhone: "03-3516-3311",
    websiteUrl: "https://www.dynac-japan.com",
    rating: 4.1,
    note: "日本橋エリアでコスパ重視の候補。",
  },
  {
    name: "goodspoon Shinjuku",
    area: "新宿",
    nearestStation: "新宿駅",
    address: "東京都新宿区新宿4-1-9 新宿ユースビル 6F",
    cuisineCategory: "イタリアン",
    budgetMinJpy: 4800,
    budgetMaxJpy: 6800,
    capacityMin: 4,
    capacityMax: 16,
    privateRoomAvailable: false,
    drinkingPlanAvailable: true,
    reservationPhone: "03-6274-8310",
    websiteUrl: "https://goodspoon.jp",
    rating: 4.0,
    note: "カジュアルで初参加者が混ざる会に向く。",
  },
  {
    name: "新宿三丁目 テラスガーデン 8848",
    area: "新宿",
    nearestStation: "新宿三丁目駅",
    address: "東京都新宿区新宿3-9-5 ゴールドビル 5F",
    cuisineCategory: "ネパール・アジア料理",
    budgetMinJpy: 4500,
    budgetMaxJpy: 6200,
    capacityMin: 4,
    capacityMax: 12,
    privateRoomAvailable: true,
    drinkingPlanAvailable: true,
    reservationPhone: "03-6380-4388",
    websiteUrl: "https://8848-group.com",
    rating: 4.1,
    note: "大皿シェア向きで懇親会の会話が回しやすい。",
  },
  {
    name: "TRATTORIA CREATTA",
    area: "丸の内",
    nearestStation: "大手町駅",
    address: "東京都千代田区丸の内1-1-3 パレスビル B1F",
    cuisineCategory: "イタリアン",
    budgetMinJpy: 4500,
    budgetMaxJpy: 6500,
    capacityMin: 3,
    capacityMax: 10,
    privateRoomAvailable: false,
    drinkingPlanAvailable: true,
    reservationPhone: "03-3287-5665",
    websiteUrl: "https://creatta.tokyo",
    rating: 4.4,
    note: "ランチ会食の定番。雰囲気が静かで資料共有しやすい。",
  },
  {
    name: "GARB Tokyo",
    area: "丸の内",
    nearestStation: "東京駅",
    address: "東京都千代田区丸の内2-2-3 丸の内仲通りビル 1F",
    cuisineCategory: "ビストロ",
    budgetMinJpy: 4000,
    budgetMaxJpy: 5800,
    capacityMin: 4,
    capacityMax: 14,
    privateRoomAvailable: false,
    drinkingPlanAvailable: true,
    reservationPhone: "03-5220-0440",
    websiteUrl: "https://garb.jp/tokyo",
    rating: 4.2,
    note: "東京駅寄りで遠方参加者が混ざる会に向く。",
  },
  {
    name: "やまや 神田西口店",
    area: "神田",
    nearestStation: "神田駅",
    address: "東京都千代田区内神田3-14-7 3F",
    cuisineCategory: "もつ鍋・和食",
    budgetMinJpy: 4800,
    budgetMaxJpy: 6200,
    capacityMin: 4,
    capacityMax: 18,
    privateRoomAvailable: true,
    drinkingPlanAvailable: true,
    reservationPhone: "03-6206-4910",
    websiteUrl: "https://restaurant-yamaya.com",
    rating: 4.0,
    note: "席間が広めで PC を置いたままでも話しやすい。",
  },
  {
    name: "塊肉&麦酒 BLOCKS 神田駅前店",
    area: "神田",
    nearestStation: "神田駅",
    address: "東京都千代田区鍛冶町2-9-18",
    cuisineCategory: "肉バル",
    budgetMinJpy: 5300,
    budgetMaxJpy: 7000,
    capacityMin: 4,
    capacityMax: 12,
    privateRoomAvailable: false,
    drinkingPlanAvailable: true,
    reservationPhone: "03-3252-7778",
    websiteUrl: "https://blocks-kanda.jp",
    rating: 4.1,
    note: "懇親色が強い会に向く明るい雰囲気。",
  },
  {
    name: "YONA YONA BEER WORKS 赤坂店",
    area: "赤坂",
    nearestStation: "赤坂見附駅",
    address: "東京都千代田区永田町2-14-3 東急プラザ赤坂 2F",
    cuisineCategory: "クラフトビール",
    budgetMinJpy: 6200,
    budgetMaxJpy: 8200,
    capacityMin: 4,
    capacityMax: 14,
    privateRoomAvailable: false,
    drinkingPlanAvailable: true,
    reservationPhone: "03-5510-4789",
    websiteUrl: "https://yonayonabeerworks.com",
    rating: 4.3,
    note: "ビール好きの参加者が多い会に強い。",
  },
  {
    name: "春秋 溜池山王",
    area: "赤坂",
    nearestStation: "溜池山王駅",
    address: "東京都千代田区永田町2-11-1 山王パークタワー 27F",
    cuisineCategory: "創作和食",
    budgetMinJpy: 7800,
    budgetMaxJpy: 9800,
    capacityMin: 2,
    capacityMax: 10,
    privateRoomAvailable: true,
    drinkingPlanAvailable: true,
    reservationPhone: "03-3592-5288",
    websiteUrl: "https://shunju.com",
    rating: 4.6,
    note: "役職者が混ざる会で安心して使える。",
  },
  {
    name: "イル キャンティ代々木公園",
    area: "代々木",
    nearestStation: "代々木公園駅",
    address: "東京都渋谷区富ヶ谷1-7-6",
    cuisineCategory: "イタリアン",
    budgetMinJpy: 5000,
    budgetMaxJpy: 6800,
    capacityMin: 4,
    capacityMax: 16,
    privateRoomAvailable: false,
    drinkingPlanAvailable: true,
    reservationPhone: "03-5453-8383",
    websiteUrl: "https://www.chianti.co.jp",
    rating: 4.0,
    note: "採用広報系のカジュアル会に相性が良い。",
  },
  {
    name: "TREE by NAKED yoyogi park",
    area: "代々木",
    nearestStation: "代々木公園駅",
    address: "東京都渋谷区富ヶ谷1-10-2",
    cuisineCategory: "ダイニング",
    budgetMinJpy: 5600,
    budgetMaxJpy: 7200,
    capacityMin: 4,
    capacityMax: 10,
    privateRoomAvailable: false,
    drinkingPlanAvailable: true,
    reservationPhone: "03-6804-9038",
    websiteUrl: "https://tree.naked.works",
    rating: 4.2,
    note: "写真映えが良く、採用交流会の投稿にも向く。",
  },
  {
    name: "虎ノ門ARBOL",
    area: "虎ノ門",
    nearestStation: "虎ノ門ヒルズ駅",
    address: "東京都港区虎ノ門2-6-3 虎ノ門ヒルズステーションタワー 4F",
    cuisineCategory: "スペイン・地中海料理",
    budgetMinJpy: 8200,
    budgetMaxJpy: 11000,
    capacityMin: 2,
    capacityMax: 8,
    privateRoomAvailable: true,
    drinkingPlanAvailable: true,
    reservationPhone: "03-6811-2205",
    websiteUrl: "https://arbol-toranomon.jp",
    rating: 4.5,
    note: "少人数会食向けで会話密度を上げやすい。",
  },
  {
    name: "tokyo whisky library",
    area: "虎ノ門",
    nearestStation: "虎ノ門駅",
    address: "東京都港区南青山5-5-24 南青山サンタキアラ教会 2F",
    cuisineCategory: "バーラウンジ",
    budgetMinJpy: 9000,
    budgetMaxJpy: 12000,
    capacityMin: 2,
    capacityMax: 8,
    privateRoomAvailable: true,
    drinkingPlanAvailable: true,
    reservationPhone: "03-6434-1163",
    websiteUrl: "https://tokyo-whisky-library.com",
    rating: 4.4,
    note: "深い話をしたいファウンダー会に向く。",
  },
  {
    name: "ブルックリンリボンフライドチキン 池袋",
    area: "池袋",
    nearestStation: "池袋駅",
    address: "東京都豊島区西池袋3-29-9 C3 ビル B1F",
    cuisineCategory: "アメリカンダイナー",
    budgetMinJpy: 4200,
    budgetMaxJpy: 5800,
    capacityMin: 4,
    capacityMax: 12,
    privateRoomAvailable: false,
    drinkingPlanAvailable: true,
    reservationPhone: "03-6912-5122",
    websiteUrl: "https://brfctokyo.com",
    rating: 3.9,
    note: "初回コミュニティ会で緊張がほぐれやすい。",
  },
  {
    name: "CHEESE KITCHEN RACLER 池袋",
    area: "池袋",
    nearestStation: "池袋駅",
    address: "東京都豊島区南池袋1-28-2 池袋パルコ 8F",
    cuisineCategory: "チーズ料理",
    budgetMinJpy: 4600,
    budgetMaxJpy: 6300,
    capacityMin: 4,
    capacityMax: 10,
    privateRoomAvailable: false,
    drinkingPlanAvailable: true,
    reservationPhone: "03-6914-2277",
    websiteUrl: "https://cheese-racler.jp",
    rating: 4.0,
    note: "女性参加者が多い会で人気が出やすい。",
  },
  {
    name: "音音 上野バンブーガーデン店",
    area: "上野",
    nearestStation: "上野駅",
    address: "東京都台東区上野公園1-52 上野バンブーガーデン 4F",
    cuisineCategory: "和食",
    budgetMinJpy: 5800,
    budgetMaxJpy: 7600,
    capacityMin: 4,
    capacityMax: 18,
    privateRoomAvailable: true,
    drinkingPlanAvailable: true,
    reservationPhone: "03-5807-2244",
    websiteUrl: "https://otooto-ueno.jp",
    rating: 4.2,
    note: "展示会帰りの導線が良く、和食で外さない。",
  },
  {
    name: "ESOLA 上野駅前店",
    area: "上野",
    nearestStation: "上野駅",
    address: "東京都台東区上野6-14-7 6F",
    cuisineCategory: "イタリアン",
    budgetMinJpy: 5200,
    budgetMaxJpy: 6800,
    capacityMin: 4,
    capacityMax: 14,
    privateRoomAvailable: false,
    drinkingPlanAvailable: true,
    reservationPhone: "03-5817-8929",
    websiteUrl: "https://esola-ueno.jp",
    rating: 4.0,
    note: "二次会流入がしやすく、賑やかめの交流会向き。",
  },
] as const;

const guestGroups = [
  ["佐藤 亮", "鈴木 未来", "高橋 海", "伊藤 彩"],
  ["中村 颯", "小林 真帆", "加藤 蓮", "吉田 楓"],
  ["山本 悠", "渡辺 花", "田中 蒼", "松本 菜月"],
  ["井上 結衣", "木村 健", "林 直樹", "清水 葵"],
  ["山崎 詩織", "森 大地", "池田 凛", "阿部 航"],
  ["橋本 颯太", "石川 美咲", "前田 優", "藤田 紗良"],
  ["岡田 隼人", "長谷川 綾", "村上 智也", "近藤 菜々子"],
  ["坂本 海斗", "遠藤 美優", "青木 陸", "福田 さくら"],
  ["太田 岳", "西村 莉子", "三浦 誠", "藤井 玲奈"],
  ["小川 健介", "後藤 由奈", "岡本 光", "原田 美月"],
  ["中島 翔", "石井 心春", "小野 遥", "竹内 颯真"],
  ["金子 里奈", "和田 俊介", "武田 由依", "菊地 葵"],
] as const;

function getPlanStatusVenueStatus(
  planStatus: PlanRow["status"],
  venuePosition: number,
): VenueRow["status"] {
  if (planStatus === "confirmed" || planStatus === "completed") {
    return venuePosition === 0 ? "confirmed" : "declined";
  }

  if (planStatus === "awaiting_reservation") {
    return venuePosition === 0 ? "reserve_intent" : "shortlisted";
  }

  if (planStatus === "venue_shortlist") {
    return venuePosition === 0 ? "selected" : "shortlisted";
  }

  if (planStatus === "cancelled") {
    return "declined";
  }

  return venuePosition === 0 ? "shortlisted" : "suggested";
}

function getReservationStatus(planStatus: PlanRow["status"]) {
  if (planStatus === "confirmed" || planStatus === "completed") {
    return "confirmed";
  }

  if (planStatus === "awaiting_reservation") {
    return "intent_sent";
  }

  if (planStatus === "cancelled") {
    return "cancelled";
  }

  return "pending";
}

function buildPlansBase() {
  return planBlueprints.map((blueprint, index) => {
    const id = demoId(100 + index);
    const createdAt = atDay(blueprint.createdOffset, 9 + (index % 3), 15);
    const updatedAt = atDay(blueprint.createdOffset + 2, 18, 10);
    const responseDeadlineAt = atDay(blueprint.eventOffset - 3, 18);

    return {
      id,
      profile_id: PRIMARY_PROFILE_ID,
      title: blueprint.title,
      slug: `digipals-plan-${index + 1}`,
      description: blueprint.description,
      status: blueprint.status,
      meetup_theme: blueprint.meetupTheme,
      area: blueprint.area,
      neighborhood: blueprint.neighborhood,
      budget_per_person_jpy: blueprint.budget,
      target_guest_count: blueprint.targetGuestCount,
      current_guest_count: blueprint.currentGuestCount,
      response_deadline_at: responseDeadlineAt,
      event_start_at: null,
      event_end_at: null,
      selected_candidate_date_id: null,
      selected_venue_id: null,
      share_token:
        blueprint.status === "draft" ? null : `share-${index + 1}-jp`,
      share_url:
        blueprint.status === "draft"
          ? null
          : `https://digipals.jp/share/share-${index + 1}-jp`,
      final_share_token:
        blueprint.status === "confirmed" || blueprint.status === "completed"
          ? `final-${index + 1}-jp`
          : null,
      final_share_url:
        blueprint.status === "confirmed" || blueprint.status === "completed"
          ? `https://digipals.jp/final/final-${index + 1}-jp`
          : null,
      payment_link_url:
        blueprint.status === "confirmed" || blueprint.status === "completed"
          ? `https://pay.digipals.jp/p/${index + 1}`
          : null,
      visibility: index % 3 === 0 ? "invite_only" : "private",
      template_label: blueprint.templateLabel,
      last_activity_at: updatedAt,
      created_at: createdAt,
      updated_at: updatedAt,
      archived_at: null,
    } satisfies PlanRow;
  });
}

export function createDemoSeedSnapshot(): DigipalsSnapshot {
  const plansBase = buildPlansBase();

  const candidateDates: CandidateDateRow[] = planBlueprints.flatMap(
    (blueprint, index) => {
      const planId = plansBase[index].id;
      const firstId = demoId(200 + index * 2);
      const secondId = demoId(201 + index * 2);

      return [
        {
          id: firstId,
          plan_id: planId,
          label: "第一候補",
          start_at: atDay(blueprint.eventOffset, 19, 0),
          end_at: atDay(blueprint.eventOffset, 21, 30),
          response_deadline_at: atDay(blueprint.eventOffset - 3, 18, 0),
          timezone: "Asia/Tokyo",
          is_locked:
            blueprint.status === "confirmed" || blueprint.status === "completed",
          created_at: atDay(blueprint.createdOffset + 1, 10),
          updated_at: atDay(blueprint.createdOffset + 1, 10),
        },
        {
          id: secondId,
          plan_id: planId,
          label: "第二候補",
          start_at: atDay(blueprint.eventOffset + 2, 19, 0),
          end_at: atDay(blueprint.eventOffset + 2, 21, 30),
          response_deadline_at: atDay(blueprint.eventOffset - 2, 18, 0),
          timezone: "Asia/Tokyo",
          is_locked: false,
          created_at: atDay(blueprint.createdOffset + 1, 10, 30),
          updated_at: atDay(blueprint.createdOffset + 1, 10, 30),
        },
      ];
    },
  );

  const venues: VenueRow[] = planBlueprints.flatMap((blueprint, index) =>
    blueprint.venueIndexes.map((catalogIndex, venuePosition) => {
      const item = venueCatalog[catalogIndex];

      return {
        id: demoId(400 + index * 2 + venuePosition),
        plan_id: plansBase[index].id,
        name: item.name,
        area: item.area,
        nearest_station: item.nearestStation,
        address: item.address,
        cuisine_category: item.cuisineCategory,
        budget_min_jpy: item.budgetMinJpy,
        budget_max_jpy: item.budgetMaxJpy,
        capacity_min: item.capacityMin,
        capacity_max: item.capacityMax,
        private_room_available: item.privateRoomAvailable,
        drinking_plan_available: item.drinkingPlanAvailable,
        reservation_phone: item.reservationPhone,
        website_url: item.websiteUrl,
        rating: item.rating,
        status: getPlanStatusVenueStatus(blueprint.status, venuePosition),
        note: item.note,
        created_at: atDay(blueprint.createdOffset + 1, 12 + venuePosition),
        updated_at: atDay(blueprint.createdOffset + 3, 11 + venuePosition),
      };
    }),
  );

  const plans: PlanRow[] = plansBase.map((plan, index) => {
    const planCandidates = candidateDates.filter(
      (candidateDate) => candidateDate.plan_id === plan.id,
    );
    const planVenues = venues.filter((venue) => venue.plan_id === plan.id);
    const selectedCandidate =
      plan.status === "confirmed" ||
      plan.status === "completed" ||
      plan.status === "awaiting_reservation" ||
      plan.status === "venue_shortlist"
        ? planCandidates[0]?.id ?? null
        : null;
    const selectedVenue =
      plan.status === "confirmed" ||
      plan.status === "completed" ||
      plan.status === "awaiting_reservation" ||
      plan.status === "venue_shortlist"
        ? planVenues[0]?.id ?? null
        : null;

    return {
      ...plan,
      selected_candidate_date_id: selectedCandidate,
      selected_venue_id: selectedVenue,
      event_start_at:
        plan.status === "confirmed" || plan.status === "completed"
          ? planCandidates[0]?.start_at ?? null
          : null,
      event_end_at:
        plan.status === "confirmed" || plan.status === "completed"
          ? planCandidates[0]?.end_at ?? null
          : null,
      last_activity_at: atDay(planBlueprints[index].createdOffset + 5, 17, 45),
      updated_at: atDay(planBlueprints[index].createdOffset + 5, 17, 45),
    };
  });

  const availabilityConsents: AvailabilityConsentRow[] = planBlueprints.flatMap(
    (blueprint, index) => {
      if (blueprint.status === "draft") {
        return [];
      }

      return guestGroups[index].map((guestName, guestIndex) => ({
        id: demoId(600 + index * 4 + guestIndex),
        plan_id: plans[index].id,
        guest_name: guestName,
        guest_email: `guest${index + 1}${guestIndex + 1}@example.jp`,
        channel: guestIndex % 2 === 0 ? "line" : "email",
        consent_status:
          guestIndex === 3 && index % 2 === 0 ? "pending" : "granted",
        consented_at:
          guestIndex === 3 && index % 2 === 0
            ? null
            : atDay(blueprint.createdOffset + 2, 14 + guestIndex),
        note:
          guestIndex === 2 ? "19時開始なら参加しやすいです。" : null,
        created_at: atDay(blueprint.createdOffset + 2, 13 + guestIndex),
      }));
    },
  );

  const availabilityResponses: AvailabilityResponseRow[] =
    planBlueprints.flatMap((blueprint, index) => {
      if (blueprint.status === "draft") {
        return [];
      }

      const planCandidates = candidateDates.filter(
        (candidateDate) => candidateDate.plan_id === plans[index].id,
      );

      return guestGroups[index].flatMap((guestName, guestIndex) =>
        planCandidates.flatMap((candidateDate, candidateIndex) => {
          const shouldSkip =
            guestIndex === 3 &&
            candidateIndex === 1 &&
            (index % 3 === 0 || blueprint.status === "collecting_availability");

          if (shouldSkip) {
            return [];
          }

          const statuses = [
            ["available", "maybe"],
            ["available", "available"],
            ["maybe", "available"],
            ["unavailable", "available"],
          ] as const;
          const responseStatus = statuses[guestIndex % statuses.length][candidateIndex];

          return [
            {
              id: demoId(900 + index * 10 + guestIndex * 2 + candidateIndex),
              plan_id: plans[index].id,
              candidate_date_id: candidateDate.id,
              guest_name: guestName,
              guest_email: `guest${index + 1}${guestIndex + 1}@example.jp`,
              response_status: responseStatus,
              note:
                responseStatus === "maybe"
                  ? "終業後の移動次第で参加可能です。"
                  : null,
              responded_at: atDay(
                blueprint.eventOffset - 6 + guestIndex,
                18,
                candidateIndex * 10,
              ),
              created_at: atDay(
                blueprint.eventOffset - 6 + guestIndex,
                18,
                candidateIndex * 10,
              ),
            },
          ];
        }),
      );
    });

  const reminders: ReminderRow[] = planBlueprints.flatMap((blueprint, index) => {
    const planId = plans[index].id;

    return [
      {
        id: demoId(1200 + index * 2),
        plan_id: planId,
        reminder_type: "availability_nudge",
        channel: "line",
        scheduled_for: atDay(blueprint.eventOffset - 5, 10),
        sent_at:
          blueprint.status === "draft" ? null : atDay(blueprint.eventOffset - 5, 10, 5),
        status: blueprint.status === "draft" ? "scheduled" : "sent",
        audience_count: blueprint.targetGuestCount,
        message: "候補日への回答をお願いします。19時開始の2案を提示しています。",
        created_at: atDay(blueprint.createdOffset + 2, 11),
        updated_at: atDay(blueprint.eventOffset - 5, 10, 5),
      },
      {
        id: demoId(1201 + index * 2),
        plan_id: planId,
        reminder_type:
          blueprint.status === "confirmed" || blueprint.status === "completed"
            ? "final_confirmation"
            : "venue_follow_up",
        channel: index % 2 === 0 ? "email" : "line",
        scheduled_for: atDay(blueprint.eventOffset - 1, 12),
        sent_at:
          blueprint.status === "completed"
            ? atDay(blueprint.eventOffset - 1, 12, 10)
            : null,
        status: blueprint.status === "completed" ? "sent" : "scheduled",
        audience_count: blueprint.currentGuestCount,
        message:
          blueprint.status === "confirmed" || blueprint.status === "completed"
            ? "最終確定案内を送る前に、参加可否の最終確認をお願いします。"
            : "会場候補を共有したので、NG があれば今日中に返信をお願いします。",
        created_at: atDay(blueprint.createdOffset + 4, 16),
        updated_at: atDay(blueprint.createdOffset + 4, 16),
      },
    ];
  });

  const reservations: ReservationRow[] = planBlueprints.flatMap((blueprint, index) => {
    if (blueprint.status === "draft") {
      return [];
    }

    const primaryVenue = venues.find(
      (venue) => venue.plan_id === plans[index].id && venue.status !== "declined",
    );

    if (!primaryVenue) {
      return [];
    }

    const reservationStatus = getReservationStatus(blueprint.status);

    return [
      {
        id: demoId(1500 + index),
        plan_id: plans[index].id,
        venue_id: primaryVenue.id,
        contact_name: "山田 真由",
        status: reservationStatus,
        expected_spend_jpy:
          blueprint.currentGuestCount * blueprint.budget + 5000,
        deposit_jpy:
          reservationStatus === "confirmed" ? 10000 : reservationStatus === "intent_sent" ? 5000 : 0,
        intent_sent_at:
          reservationStatus === "intent_sent" || reservationStatus === "confirmed"
            ? atDay(blueprint.eventOffset - 4, 11, 15)
            : null,
        confirmed_at:
          reservationStatus === "confirmed"
            ? atDay(blueprint.eventOffset - 3, 13, 20)
            : null,
        confirmation_number:
          reservationStatus === "confirmed"
            ? `DP-${index + 1}-2026`
            : null,
        note:
          reservationStatus === "pending"
            ? "返信待ち"
            : reservationStatus === "intent_sent"
              ? "人数確定後に本予約予定"
              : "着席レイアウトで確定",
        created_at: atDay(blueprint.createdOffset + 3, 15),
        updated_at: atDay(blueprint.createdOffset + 5, 12),
      },
    ];
  });

  const memories: MemoryRow[] = planBlueprints.map((blueprint, index) => ({
    id: demoId(1700 + index),
    plan_id: plans[index].id,
    title: `${blueprint.title} メモ`,
    summary:
      blueprint.status === "completed"
        ? "参加者の紹介タイムが盛り上がり、次回は LT を2本入れる案が好評だった。"
        : blueprint.status === "confirmed"
          ? "事前共有資料の一枚目に参加者一覧を入れると会話が始めやすい見込み。"
          : "会の目的と参加者像を再確認し、会場選びの優先順位を合わせた。",
    photo_url: null,
    spend_total_jpy:
      blueprint.status === "completed"
        ? blueprint.currentGuestCount * blueprint.budget + 12000
        : blueprint.status === "confirmed"
          ? blueprint.currentGuestCount * blueprint.budget
          : null,
    attendee_count:
      blueprint.status === "completed" || blueprint.status === "confirmed"
        ? blueprint.currentGuestCount
        : null,
    created_at: atDay(blueprint.eventOffset + 1, 10),
    updated_at: atDay(blueprint.eventOffset + 1, 10),
  }));

  const activities: ActivityRow[] = planBlueprints.flatMap((blueprint, index) => [
    {
      id: demoId(1900 + index * 3),
      plan_id: plans[index].id,
      activity_type: "plan_created",
      title: "企画を作成",
      description: `${blueprint.title} を作成し、基本条件を登録しました。`,
      actor_name: "山田 真由",
      metadata: { status: blueprint.status, area: blueprint.area },
      created_at: atDay(blueprint.createdOffset, 9, 30),
    },
    {
      id: demoId(1901 + index * 3),
      plan_id: plans[index].id,
      activity_type:
        blueprint.status === "draft" ? "availability_shared" : "venue_shortlisted",
      title: blueprint.status === "draft" ? "候補日を準備" : "会場候補を整理",
      description:
        blueprint.status === "draft"
          ? "候補日2件を下書きとして作成しました。"
          : "会場候補を2件に絞り、予算感を整理しました。",
      actor_name: "山田 真由",
      metadata: { planId: plans[index].id },
      created_at: atDay(blueprint.createdOffset + 2, 16, 15),
    },
    {
      id: demoId(1902 + index * 3),
      plan_id: plans[index].id,
      activity_type:
        blueprint.status === "confirmed" || blueprint.status === "completed"
          ? "plan_confirmed"
          : "reservation_progress",
      title:
        blueprint.status === "confirmed" || blueprint.status === "completed"
          ? "日程を確定"
          : "次の打ち手を更新",
      description:
        blueprint.status === "confirmed" || blueprint.status === "completed"
          ? "第一候補で確定し、参加者向け共有リンクを更新しました。"
          : "未回答者数と会場候補の進捗を更新しました。",
      actor_name: "山田 真由",
      metadata: { planId: plans[index].id, status: blueprint.status },
      created_at: atDay(blueprint.createdOffset + 5, 17, 45),
    },
  ]);

  const analyticsEvents: AnalyticsEventRow[] = planBlueprints.map(
    (blueprint, index) => ({
      id: demoId(2200 + index),
      event_name:
        index % 2 === 0 ? "plan_detail_viewed" : "share_link_copied",
      plan_id: plans[index].id,
      actor_name: "山田 真由",
      source: "web",
      payload:
        index % 2 === 0
          ? { area: blueprint.area, section: "dashboard" }
          : { channel: "line", templateLabel: blueprint.templateLabel },
      created_at: atDay(blueprint.createdOffset + 4, 19, 5),
    }),
  );

  return {
    profiles: [profile],
    settings: [settings],
    plans,
    candidateDates,
    availabilityConsents,
    availabilityResponses,
    venues,
    reservations,
    reminders,
    memories,
    activities,
    analyticsEvents,
  };
}
