truncate table
  public.analytics_events,
  public.plan_activities,
  public.plan_memories,
  public.plan_reminders,
  public.plan_reservations,
  public.plan_venues,
  public.plan_availability_responses,
  public.plan_availability_consents,
  public.plan_candidate_dates,
  public.plans,
  public.user_settings,
  public.profiles
restart identity cascade;

insert into public.profiles (
  id,
  display_name,
  email,
  team_name,
  role_title,
  home_area,
  preferred_station,
  bio,
  created_at,
  updated_at
)
values (
  '00000000-0000-0000-0000-000000000001',
  '山田 真由',
  'mayu.yamada@digipals.jp',
  'Digipals Japan',
  'Meetup Program Manager',
  '渋谷区',
  '渋谷駅',
  '東京エリアの少人数ミートアップを企画し、日程調整から会場選定までを一貫して担当しています。',
  '2026-01-27T00:00:00Z',
  '2026-03-07T09:30:00Z'
);

insert into public.user_settings (
  id,
  profile_id,
  default_guest_size,
  default_budget_jpy,
  preferred_areas,
  default_reminder_hours,
  notifications_email,
  notifications_line,
  timezone,
  created_at,
  updated_at
)
values (
  '00000000-0000-0000-0000-000000000002',
  '00000000-0000-0000-0000-000000000001',
  8,
  6500,
  array['渋谷','恵比寿','丸の内','品川'],
  array[72,24],
  true,
  true,
  'Asia/Tokyo',
  '2026-01-27T00:30:00Z',
  '2026-03-06T08:00:00Z'
);

with plan_seed as (
  select *
  from jsonb_to_recordset(
    '[
      {"id":"00000000-0000-0000-0000-000000000100","slug":"digipals-plan-1","title":"渋谷プロダクト交流ディナー","description":"Digipals Japan のプロダクト担当者を集めた月例ディナー。近況共有と次回 LT テーマのすり合わせを行う。","status":"collecting_availability","theme":"プロダクト","area":"渋谷","neighborhood":"神南","budget":6800,"target":8,"current":6,"response_deadline_at":"2026-03-10T09:00:00Z","event_start_at":null,"event_end_at":null,"visibility":"invite_only","template_label":"月例交流会","created_at":"2026-01-28T00:00:00Z","updated_at":"2026-02-02T08:45:00Z"},
      {"id":"00000000-0000-0000-0000-000000000101","slug":"digipals-plan-2","title":"恵比寿デザインリーダー会","description":"デザインマネージャーと PM が集まり、採用広報の事例共有をする少人数ディナー。","status":"venue_shortlist","theme":"デザイン","area":"恵比寿","neighborhood":"恵比寿南","budget":7500,"target":6,"current":5,"response_deadline_at":"2026-03-14T09:00:00Z","event_start_at":null,"event_end_at":null,"visibility":"private","template_label":"リーダー会","created_at":"2026-01-31T00:00:00Z","updated_at":"2026-02-05T09:15:00Z"},
      {"id":"00000000-0000-0000-0000-000000000102","slug":"digipals-plan-3","title":"品川BizOps朝食会","description":"BizOps メンバー向けの朝食会。KPI 共有と Q2 の部門横断施策を話す。","status":"draft","theme":"BizOps","area":"品川","neighborhood":"港南","budget":3800,"target":5,"current":2,"response_deadline_at":"2026-03-18T09:00:00Z","event_start_at":null,"event_end_at":null,"visibility":"private","template_label":"朝食会","created_at":"2026-02-03T00:00:00Z","updated_at":"2026-02-08T08:15:00Z"},
      {"id":"00000000-0000-0000-0000-000000000103","slug":"digipals-plan-4","title":"日本橋AI活用ラウンドテーブル","description":"社内 AI 活用をテーマに、業務自動化の成功例を持ち寄るディスカッション形式の会。","status":"confirmed","theme":"AI活用","area":"日本橋","neighborhood":"室町","budget":8200,"target":10,"current":9,"response_deadline_at":"2026-03-03T09:00:00Z","event_start_at":"2026-03-13T10:00:00Z","event_end_at":"2026-03-13T12:30:00Z","visibility":"invite_only","template_label":"ラウンドテーブル","created_at":"2026-02-06T00:00:00Z","updated_at":"2026-02-11T08:45:00Z"},
      {"id":"00000000-0000-0000-0000-000000000104","slug":"digipals-plan-5","title":"新宿コミュニティ運営勉強会","description":"コミュニティマネージャー同士でイベント設計の型を比較する勉強会後の懇親会。","status":"completed","theme":"コミュニティ運営","area":"新宿","neighborhood":"新宿三丁目","budget":6000,"target":12,"current":11,"response_deadline_at":"2026-02-28T09:00:00Z","event_start_at":"2026-03-10T10:00:00Z","event_end_at":"2026-03-10T12:30:00Z","visibility":"private","template_label":"勉強会懇親会","created_at":"2026-02-09T00:00:00Z","updated_at":"2026-02-14T09:00:00Z"},
      {"id":"00000000-0000-0000-0000-000000000105","slug":"digipals-plan-6","title":"丸の内SaaS事業開発ランチ","description":"事業開発責任者の情報交換ランチ。パートナーセールスとイベント共催の実務を詰める。","status":"awaiting_reservation","theme":"事業開発","area":"丸の内","neighborhood":"丸の内","budget":5200,"target":7,"current":6,"response_deadline_at":"2026-03-12T09:00:00Z","event_start_at":null,"event_end_at":null,"visibility":"private","template_label":"ランチ会","created_at":"2026-02-13T00:00:00Z","updated_at":"2026-02-18T08:30:00Z"},
      {"id":"00000000-0000-0000-0000-000000000106","slug":"digipals-plan-7","title":"神田エンジニアもくもく懇親会","description":"もくもく会後に軽く食事をしながら、採用候補者向けに開発文化を共有する場。","status":"collecting_availability","theme":"エンジニアリング","area":"神田","neighborhood":"内神田","budget":5500,"target":9,"current":7,"response_deadline_at":"2026-03-16T09:00:00Z","event_start_at":null,"event_end_at":null,"visibility":"private","template_label":"もくもく会","created_at":"2026-02-16T00:00:00Z","updated_at":"2026-02-21T08:45:00Z"},
      {"id":"00000000-0000-0000-0000-000000000107","slug":"digipals-plan-8","title":"赤坂プロダクトマーケ夜会","description":"PMM と営業企画が集まり、イベント起点のリード獲得施策をディナー形式で議論する。","status":"venue_shortlist","theme":"プロダクトマーケ","area":"赤坂","neighborhood":"赤坂","budget":7800,"target":8,"current":6,"response_deadline_at":"2026-03-19T09:00:00Z","event_start_at":null,"event_end_at":null,"visibility":"private","template_label":"夜会","created_at":"2026-02-19T00:00:00Z","updated_at":"2026-02-24T09:10:00Z"},
      {"id":"00000000-0000-0000-0000-000000000108","slug":"digipals-plan-9","title":"代々木スタートアップ採用交流会","description":"採用責任者と人事企画が集まり、カジュアル面談からオファーまでの歩留まり改善を話す。","status":"confirmed","theme":"採用","area":"代々木","neighborhood":"千駄ヶ谷","budget":6400,"target":10,"current":9,"response_deadline_at":"2026-03-06T09:00:00Z","event_start_at":"2026-03-16T10:00:00Z","event_end_at":"2026-03-16T12:30:00Z","visibility":"invite_only","template_label":"採用交流会","created_at":"2026-02-22T00:00:00Z","updated_at":"2026-02-27T08:45:00Z"},
      {"id":"00000000-0000-0000-0000-000000000109","slug":"digipals-plan-10","title":"虎ノ門ファウンダー少人数会","description":"シリーズA前後の起業家を集めた少人数ディナー。海外展開と採用の両立をテーマにする。","status":"completed","theme":"ファウンダー","area":"虎ノ門","neighborhood":"虎ノ門","budget":9800,"target":6,"current":6,"response_deadline_at":"2026-02-26T09:00:00Z","event_start_at":"2026-03-08T10:00:00Z","event_end_at":"2026-03-08T12:30:00Z","visibility":"private","template_label":"ファウンダー会","created_at":"2026-02-25T00:00:00Z","updated_at":"2026-03-02T09:20:00Z"},
      {"id":"00000000-0000-0000-0000-000000000110","slug":"digipals-plan-11","title":"池袋コミュニティ立ち上げ会","description":"新規コミュニティ立ち上げ担当者のキックオフ。会の型や告知導線を擦り合わせる。","status":"draft","theme":"コミュニティ立ち上げ","area":"池袋","neighborhood":"南池袋","budget":4800,"target":8,"current":3,"response_deadline_at":"2026-03-24T09:00:00Z","event_start_at":null,"event_end_at":null,"visibility":"private","template_label":"キックオフ","created_at":"2026-02-28T00:00:00Z","updated_at":"2026-03-05T08:00:00Z"},
      {"id":"00000000-0000-0000-0000-000000000111","slug":"digipals-plan-12","title":"上野ものづくりMeetup懇親会","description":"ハードウェアと SaaS の横断交流会。展示の振り返りと次回テーマ候補を議論する。","status":"collecting_availability","theme":"ものづくり","area":"上野","neighborhood":"東上野","budget":6200,"target":9,"current":7,"response_deadline_at":"2026-03-28T09:00:00Z","event_start_at":null,"event_end_at":null,"visibility":"private","template_label":"展示会懇親会","created_at":"2026-03-03T00:00:00Z","updated_at":"2026-03-08T08:30:00Z"}
    ]'::jsonb
  ) as x(
    id uuid,
    slug text,
    title text,
    description text,
    status public.plan_status,
    theme text,
    area text,
    neighborhood text,
    budget integer,
    target integer,
    current integer,
    response_deadline_at timestamptz,
    event_start_at timestamptz,
    event_end_at timestamptz,
    visibility public.visibility_level,
    template_label text,
    created_at timestamptz,
    updated_at timestamptz
  )
)
insert into public.plans (
  id,
  profile_id,
  title,
  slug,
  description,
  status,
  meetup_theme,
  area,
  neighborhood,
  budget_per_person_jpy,
  target_guest_count,
  current_guest_count,
  response_deadline_at,
  event_start_at,
  event_end_at,
  visibility,
  template_label,
  share_token,
  share_url,
  final_share_token,
  final_share_url,
  payment_link_url,
  last_activity_at,
  created_at,
  updated_at,
  archived_at
)
select
  id,
  '00000000-0000-0000-0000-000000000001',
  title,
  slug,
  description,
  status,
  theme,
  area,
  neighborhood,
  budget,
  target,
  current,
  response_deadline_at,
  event_start_at,
  event_end_at,
  visibility,
  template_label,
  case when status = 'draft' then null else 'share-' || right(slug, 1) || '-jp' end,
  case when status = 'draft' then null else 'https://digipals.jp/share/' || 'share-' || right(slug, 1) || '-jp' end,
  case when status in ('confirmed', 'completed') then 'final-' || right(slug, 1) || '-jp' else null end,
  case when status in ('confirmed', 'completed') then 'https://digipals.jp/final/' || 'final-' || right(slug, 1) || '-jp' else null end,
  case when status in ('confirmed', 'completed') then 'https://pay.digipals.jp/p/' || right(slug, 1) else null end,
  updated_at,
  created_at,
  updated_at,
  null
from plan_seed;

insert into public.plan_candidate_dates (
  id,
  plan_id,
  label,
  start_at,
  end_at,
  response_deadline_at,
  timezone,
  is_locked,
  created_at,
  updated_at
)
select
  gen_random_uuid(),
  p.id,
  case when slot.slot_no = 1 then '第一候補' else '第二候補' end,
  coalesce(p.event_start_at, p.response_deadline_at + interval '3 day') + ((slot.slot_no - 1) * interval '2 day'),
  coalesce(p.event_end_at, p.response_deadline_at + interval '3 day' + interval '2 hour 30 minute') + ((slot.slot_no - 1) * interval '2 day'),
  p.response_deadline_at + ((slot.slot_no - 1) * interval '1 day'),
  'Asia/Tokyo',
  (slot.slot_no = 1 and p.status in ('confirmed', 'completed')),
  p.created_at + interval '1 day',
  p.updated_at
from public.plans p
cross join (values (1), (2)) as slot(slot_no);

with venue_seed as (
  select *
  from jsonb_to_recordset(
    '[
      {"slug":"digipals-plan-1","name":"THE THEATRE TABLE","area":"渋谷","station":"渋谷駅","address":"東京都渋谷区神南1-12-16 渋谷シアタービル 11F","cuisine":"イタリアン","budget_min":6000,"budget_max":8500,"capacity_min":4,"capacity_max":14,"private_room":true,"drinks":true,"phone":"03-5459-8631","site":"https://thetheatretable.com","rating":4.4,"status":"shortlisted","note":"窓際席は会話しやすく、6〜8名会で使いやすい。"},
      {"slug":"digipals-plan-1","name":"347CAFE&LOUNGE","area":"渋谷","station":"渋谷駅","address":"東京都渋谷区渋谷1-23-16 cocoti 3F","cuisine":"カフェダイニング","budget_min":5200,"budget_max":7200,"capacity_min":4,"capacity_max":12,"private_room":false,"drinks":true,"phone":"03-5766-3798","site":"https://www.347cafe.com","rating":4.1,"status":"suggested","note":"早い時間なら落ち着いたテーブル確保がしやすい。"},
      {"slug":"digipals-plan-2","name":"KICHIRI 恵比寿","area":"恵比寿","station":"恵比寿駅","address":"東京都渋谷区恵比寿1-8-12 キュープラザ恵比寿 6F","cuisine":"創作和食","budget_min":6500,"budget_max":7800,"capacity_min":4,"capacity_max":16,"private_room":true,"drinks":true,"phone":"03-5793-7557","site":"https://www.kichiri.co.jp","rating":4.2,"status":"selected","note":"個室優先で予約しやすく、役職者会にも向く。"},
      {"slug":"digipals-plan-2","name":"MEDUSA","area":"恵比寿","station":"恵比寿駅","address":"東京都渋谷区恵比寿1-8-12 EBIS Q PLAZA B1F","cuisine":"イタリアン","budget_min":7000,"budget_max":9000,"capacity_min":2,"capacity_max":10,"private_room":true,"drinks":true,"phone":"03-6408-6688","site":"https://www.bagus-99.com/medusa","rating":4.3,"status":"shortlisted","note":"半個室の落ち着きがあり、1対1の会話もやりやすい。"},
      {"slug":"digipals-plan-3","name":"アロハテーブル 大崎","area":"品川","station":"大崎駅","address":"東京都品川区北品川5-5-15 大崎ブライトコア 1F","cuisine":"ハワイアン","budget_min":3200,"budget_max":4500,"capacity_min":3,"capacity_max":8,"private_room":false,"drinks":false,"phone":"03-6277-2564","site":"https://www.alohatable.com","rating":4.0,"status":"shortlisted","note":"朝の打ち合わせ後にそのまま使いやすい軽食中心の構成。"},
      {"slug":"digipals-plan-3","name":"CAFE&HALL ours","area":"品川","station":"品川駅","address":"東京都港区港南2-4-7 石橋ビル 1F","cuisine":"カフェ","budget_min":2800,"budget_max":4200,"capacity_min":4,"capacity_max":12,"private_room":false,"drinks":false,"phone":"03-6712-5180","site":"https://ourscafe.jp","rating":3.9,"status":"suggested","note":"朝会やランチ会に向く静かな席あり。"},
      {"slug":"digipals-plan-4","name":"ニホンバシ イチノイチノイチ","area":"日本橋","station":"日本橋駅","address":"東京都中央区日本橋1-1-1 国分ビルディング 1F","cuisine":"和食","budget_min":7000,"budget_max":9200,"capacity_min":4,"capacity_max":20,"private_room":true,"drinks":true,"phone":"03-3516-3111","site":"https://www.dd-holdings.jp/shops/ichinoichi","rating":4.5,"status":"confirmed","note":"会食利用が多く、名刺交換しやすい導線。"},
      {"slug":"digipals-plan-4","name":"鳥どり 日本橋店","area":"日本橋","station":"三越前駅","address":"東京都中央区日本橋室町2-4-3 YUITO 3F","cuisine":"鶏料理","budget_min":5800,"budget_max":7600,"capacity_min":4,"capacity_max":14,"private_room":true,"drinks":true,"phone":"03-3516-3311","site":"https://www.dynac-japan.com","rating":4.1,"status":"declined","note":"日本橋エリアでコスパ重視の候補。"},
      {"slug":"digipals-plan-5","name":"goodspoon Shinjuku","area":"新宿","station":"新宿駅","address":"東京都新宿区新宿4-1-9 新宿ユースビル 6F","cuisine":"イタリアン","budget_min":4800,"budget_max":6800,"capacity_min":4,"capacity_max":16,"private_room":false,"drinks":true,"phone":"03-6274-8310","site":"https://goodspoon.jp","rating":4.0,"status":"confirmed","note":"カジュアルで初参加者が混ざる会に向く。"},
      {"slug":"digipals-plan-5","name":"新宿三丁目 テラスガーデン 8848","area":"新宿","station":"新宿三丁目駅","address":"東京都新宿区新宿3-9-5 ゴールドビル 5F","cuisine":"ネパール・アジア料理","budget_min":4500,"budget_max":6200,"capacity_min":4,"capacity_max":12,"private_room":true,"drinks":true,"phone":"03-6380-4388","site":"https://8848-group.com","rating":4.1,"status":"declined","note":"大皿シェア向きで懇親会の会話が回しやすい。"},
      {"slug":"digipals-plan-6","name":"TRATTORIA CREATTA","area":"丸の内","station":"大手町駅","address":"東京都千代田区丸の内1-1-3 パレスビル B1F","cuisine":"イタリアン","budget_min":4500,"budget_max":6500,"capacity_min":3,"capacity_max":10,"private_room":false,"drinks":true,"phone":"03-3287-5665","site":"https://creatta.tokyo","rating":4.4,"status":"reserve_intent","note":"ランチ会食の定番。雰囲気が静かで資料共有しやすい。"},
      {"slug":"digipals-plan-6","name":"GARB Tokyo","area":"丸の内","station":"東京駅","address":"東京都千代田区丸の内2-2-3 丸の内仲通りビル 1F","cuisine":"ビストロ","budget_min":4000,"budget_max":5800,"capacity_min":4,"capacity_max":14,"private_room":false,"drinks":true,"phone":"03-5220-0440","site":"https://garb.jp/tokyo","rating":4.2,"status":"shortlisted","note":"東京駅寄りで遠方参加者が混ざる会に向く。"},
      {"slug":"digipals-plan-7","name":"やまや 神田西口店","area":"神田","station":"神田駅","address":"東京都千代田区内神田3-14-7 3F","cuisine":"もつ鍋・和食","budget_min":4800,"budget_max":6200,"capacity_min":4,"capacity_max":18,"private_room":true,"drinks":true,"phone":"03-6206-4910","site":"https://restaurant-yamaya.com","rating":4.0,"status":"shortlisted","note":"席間が広めで PC を置いたままでも話しやすい。"},
      {"slug":"digipals-plan-7","name":"塊肉&麦酒 BLOCKS 神田駅前店","area":"神田","station":"神田駅","address":"東京都千代田区鍛冶町2-9-18","cuisine":"肉バル","budget_min":5300,"budget_max":7000,"capacity_min":4,"capacity_max":12,"private_room":false,"drinks":true,"phone":"03-3252-7778","site":"https://blocks-kanda.jp","rating":4.1,"status":"suggested","note":"懇親色が強い会に向く明るい雰囲気。"},
      {"slug":"digipals-plan-8","name":"YONA YONA BEER WORKS 赤坂店","area":"赤坂","station":"赤坂見附駅","address":"東京都千代田区永田町2-14-3 東急プラザ赤坂 2F","cuisine":"クラフトビール","budget_min":6200,"budget_max":8200,"capacity_min":4,"capacity_max":14,"private_room":false,"drinks":true,"phone":"03-5510-4789","site":"https://yonayonabeerworks.com","rating":4.3,"status":"selected","note":"ビール好きの参加者が多い会に強い。"},
      {"slug":"digipals-plan-8","name":"春秋 溜池山王","area":"赤坂","station":"溜池山王駅","address":"東京都千代田区永田町2-11-1 山王パークタワー 27F","cuisine":"創作和食","budget_min":7800,"budget_max":9800,"capacity_min":2,"capacity_max":10,"private_room":true,"drinks":true,"phone":"03-3592-5288","site":"https://shunju.com","rating":4.6,"status":"shortlisted","note":"役職者が混ざる会で安心して使える。"},
      {"slug":"digipals-plan-9","name":"イル キャンティ代々木公園","area":"代々木","station":"代々木公園駅","address":"東京都渋谷区富ヶ谷1-7-6","cuisine":"イタリアン","budget_min":5000,"budget_max":6800,"capacity_min":4,"capacity_max":16,"private_room":false,"drinks":true,"phone":"03-5453-8383","site":"https://www.chianti.co.jp","rating":4.0,"status":"confirmed","note":"採用広報系のカジュアル会に相性が良い。"},
      {"slug":"digipals-plan-9","name":"TREE by NAKED yoyogi park","area":"代々木","station":"代々木公園駅","address":"東京都渋谷区富ヶ谷1-10-2","cuisine":"ダイニング","budget_min":5600,"budget_max":7200,"capacity_min":4,"capacity_max":10,"private_room":false,"drinks":true,"phone":"03-6804-9038","site":"https://tree.naked.works","rating":4.2,"status":"declined","note":"写真映えが良く、採用交流会の投稿にも向く。"},
      {"slug":"digipals-plan-10","name":"虎ノ門ARBOL","area":"虎ノ門","station":"虎ノ門ヒルズ駅","address":"東京都港区虎ノ門2-6-3 虎ノ門ヒルズステーションタワー 4F","cuisine":"スペイン・地中海料理","budget_min":8200,"budget_max":11000,"capacity_min":2,"capacity_max":8,"private_room":true,"drinks":true,"phone":"03-6811-2205","site":"https://arbol-toranomon.jp","rating":4.5,"status":"confirmed","note":"少人数会食向けで会話密度を上げやすい。"},
      {"slug":"digipals-plan-10","name":"tokyo whisky library","area":"虎ノ門","station":"虎ノ門駅","address":"東京都港区南青山5-5-24 南青山サンタキアラ教会 2F","cuisine":"バーラウンジ","budget_min":9000,"budget_max":12000,"capacity_min":2,"capacity_max":8,"private_room":true,"drinks":true,"phone":"03-6434-1163","site":"https://tokyo-whisky-library.com","rating":4.4,"status":"declined","note":"深い話をしたいファウンダー会に向く。"},
      {"slug":"digipals-plan-11","name":"ブルックリンリボンフライドチキン 池袋","area":"池袋","station":"池袋駅","address":"東京都豊島区西池袋3-29-9 C3 ビル B1F","cuisine":"アメリカンダイナー","budget_min":4200,"budget_max":5800,"capacity_min":4,"capacity_max":12,"private_room":false,"drinks":true,"phone":"03-6912-5122","site":"https://brfctokyo.com","rating":3.9,"status":"shortlisted","note":"初回コミュニティ会で緊張がほぐれやすい。"},
      {"slug":"digipals-plan-11","name":"CHEESE KITCHEN RACLER 池袋","area":"池袋","station":"池袋駅","address":"東京都豊島区南池袋1-28-2 池袋パルコ 8F","cuisine":"チーズ料理","budget_min":4600,"budget_max":6300,"capacity_min":4,"capacity_max":10,"private_room":false,"drinks":true,"phone":"03-6914-2277","site":"https://cheese-racler.jp","rating":4.0,"status":"suggested","note":"女性参加者が多い会で人気が出やすい。"},
      {"slug":"digipals-plan-12","name":"音音 上野バンブーガーデン店","area":"上野","station":"上野駅","address":"東京都台東区上野公園1-52 上野バンブーガーデン 4F","cuisine":"和食","budget_min":5800,"budget_max":7600,"capacity_min":4,"capacity_max":18,"private_room":true,"drinks":true,"phone":"03-5807-2244","site":"https://otooto-ueno.jp","rating":4.2,"status":"shortlisted","note":"展示会帰りの導線が良く、和食で外さない。"},
      {"slug":"digipals-plan-12","name":"ESOLA 上野駅前店","area":"上野","station":"上野駅","address":"東京都台東区上野6-14-7 6F","cuisine":"イタリアン","budget_min":5200,"budget_max":6800,"capacity_min":4,"capacity_max":14,"private_room":false,"drinks":true,"phone":"03-5817-8929","site":"https://esola-ueno.jp","rating":4.0,"status":"suggested","note":"二次会流入がしやすく、賑やかめの交流会向き。"}
    ]'::jsonb
  ) as x(
    slug text,
    name text,
    area text,
    station text,
    address text,
    cuisine text,
    budget_min integer,
    budget_max integer,
    capacity_min integer,
    capacity_max integer,
    private_room boolean,
    drinks boolean,
    phone text,
    site text,
    rating numeric,
    status public.venue_status,
    note text
  )
)
insert into public.plan_venues (
  id,
  plan_id,
  name,
  area,
  nearest_station,
  address,
  cuisine_category,
  budget_min_jpy,
  budget_max_jpy,
  capacity_min,
  capacity_max,
  private_room_available,
  drinking_plan_available,
  reservation_phone,
  website_url,
  rating,
  status,
  note,
  created_at,
  updated_at
)
select
  gen_random_uuid(),
  p.id,
  v.name,
  v.area,
  v.station,
  v.address,
  v.cuisine,
  v.budget_min,
  v.budget_max,
  v.capacity_min,
  v.capacity_max,
  v.private_room,
  v.drinks,
  v.phone,
  v.site,
  v.rating,
  v.status,
  v.note,
  p.created_at + interval '1 day',
  p.updated_at
from venue_seed v
join public.plans p on p.slug = v.slug;

update public.plans p
set
  selected_candidate_date_id = (
    select c.id
    from public.plan_candidate_dates c
    where c.plan_id = p.id
    order by c.start_at asc
    limit 1
  ),
  selected_venue_id = (
    select v.id
    from public.plan_venues v
    where v.plan_id = p.id
      and v.status in ('selected', 'reserve_intent', 'confirmed', 'shortlisted')
    order by v.updated_at desc, v.rating desc
    limit 1
  ),
  share_token = coalesce(p.share_token, 'share-' || right(p.slug, 1) || '-jp'),
  share_url = coalesce(p.share_url, 'https://digipals.jp/share/share-' || right(p.slug, 1) || '-jp'),
  final_share_token = case when p.status in ('confirmed', 'completed') then coalesce(p.final_share_token, 'final-' || right(p.slug, 1) || '-jp') else null end,
  final_share_url = case when p.status in ('confirmed', 'completed') then coalesce(p.final_share_url, 'https://digipals.jp/final/final-' || right(p.slug, 1) || '-jp') else null end,
  payment_link_url = case when p.status in ('confirmed', 'completed') then coalesce(p.payment_link_url, 'https://pay.digipals.jp/p/' || right(p.slug, 1)) else null end
where p.status in ('venue_shortlist', 'awaiting_reservation', 'confirmed', 'completed');

with guest_seed as (
  select *
  from jsonb_to_recordset(
    '[
      {"guest_name":"佐藤 亮","guest_email":"guest01@example.jp","rank":1},
      {"guest_name":"鈴木 未来","guest_email":"guest02@example.jp","rank":2},
      {"guest_name":"高橋 海","guest_email":"guest03@example.jp","rank":3},
      {"guest_name":"伊藤 彩","guest_email":"guest04@example.jp","rank":4}
    ]'::jsonb
  ) as x(guest_name text, guest_email text, rank integer)
)
insert into public.plan_availability_consents (
  id,
  plan_id,
  guest_name,
  guest_email,
  channel,
  consent_status,
  consented_at,
  note,
  created_at
)
select
  gen_random_uuid(),
  p.id,
  g.guest_name,
  replace(g.guest_email, 'guest', 'plan' || right(p.slug, 1) || '-guest'),
  case when g.rank % 2 = 0 then 'email'::public.channel_type else 'line'::public.channel_type end,
  case when g.rank = 4 and p.status = 'collecting_availability' then 'pending'::public.consent_status else 'granted'::public.consent_status end,
  case when g.rank = 4 and p.status = 'collecting_availability' then null else p.created_at + interval '2 day' + make_interval(hours => g.rank) end,
  case when g.rank = 3 then '19時開始なら参加しやすいです。' else null end,
  p.created_at + interval '2 day'
from public.plans p
cross join guest_seed g
where p.status <> 'draft';

with guest_seed as (
  select *
  from jsonb_to_recordset(
    '[
      {"guest_name":"佐藤 亮","guest_email":"guest01@example.jp","rank":1},
      {"guest_name":"鈴木 未来","guest_email":"guest02@example.jp","rank":2},
      {"guest_name":"高橋 海","guest_email":"guest03@example.jp","rank":3},
      {"guest_name":"伊藤 彩","guest_email":"guest04@example.jp","rank":4}
    ]'::jsonb
  ) as x(guest_name text, guest_email text, rank integer)
)
insert into public.plan_availability_responses (
  id,
  plan_id,
  candidate_date_id,
  guest_name,
  guest_email,
  response_status,
  note,
  responded_at,
  created_at
)
select
  gen_random_uuid(),
  p.id,
  c.id,
  g.guest_name,
  replace(g.guest_email, 'guest', 'plan' || right(p.slug, 1) || '-guest'),
  case
    when g.rank = 1 then 'available'::public.response_status
    when g.rank = 2 and c.label = '第一候補' then 'available'::public.response_status
    when g.rank = 2 then 'maybe'::public.response_status
    when g.rank = 3 and c.label = '第一候補' then 'maybe'::public.response_status
    when g.rank = 3 then 'available'::public.response_status
    when c.label = '第一候補' then 'unavailable'::public.response_status
    else 'available'::public.response_status
  end,
  case when g.rank in (2, 3) and c.label = '第二候補' then '終業後の移動次第で参加可能です。' else null end,
  p.response_deadline_at - interval '2 day' + make_interval(hours => g.rank),
  p.response_deadline_at - interval '2 day' + make_interval(hours => g.rank)
from public.plans p
join public.plan_candidate_dates c on c.plan_id = p.id
cross join guest_seed g
where p.status <> 'draft'
  and not (g.rank = 4 and c.label = '第二候補' and p.status = 'collecting_availability');

insert into public.plan_reminders (
  id,
  plan_id,
  reminder_type,
  channel,
  scheduled_for,
  sent_at,
  status,
  audience_count,
  message,
  created_at,
  updated_at
)
select
  gen_random_uuid(),
  p.id,
  reminder.reminder_type,
  reminder.channel,
  reminder.scheduled_for,
  reminder.sent_at,
  reminder.status,
  p.target_guest_count,
  reminder.message,
  p.created_at + interval '3 day',
  p.updated_at
from public.plans p
cross join lateral (
  values
    (
      'availability_nudge'::public.reminder_type,
      'line'::public.channel_type,
      p.response_deadline_at - interval '2 day',
      case when p.status = 'draft' then null else p.response_deadline_at - interval '2 day' + interval '5 minute' end,
      case when p.status = 'draft' then 'scheduled'::public.reminder_status else 'sent'::public.reminder_status end,
      '候補日への回答をお願いします。'
    ),
    (
      case when p.status in ('confirmed', 'completed') then 'final_confirmation'::public.reminder_type else 'venue_follow_up'::public.reminder_type end,
      case when right(p.slug, 1)::int % 2 = 0 then 'email'::public.channel_type else 'line'::public.channel_type end,
      coalesce(p.event_start_at, p.response_deadline_at + interval '2 day') - interval '1 day',
      case when p.status = 'completed' then coalesce(p.event_start_at, p.response_deadline_at + interval '2 day') - interval '1 day' + interval '10 minute' else null end,
      case when p.status = 'completed' then 'sent'::public.reminder_status else 'scheduled'::public.reminder_status end,
      case when p.status in ('confirmed', 'completed') then '最終案内前の確認をお願いします。' else '会場候補の最終確認をお願いします。' end
    )
) as reminder(reminder_type, channel, scheduled_for, sent_at, status, message);

insert into public.plan_reservations (
  id,
  plan_id,
  venue_id,
  contact_name,
  status,
  expected_spend_jpy,
  deposit_jpy,
  intent_sent_at,
  confirmed_at,
  confirmation_number,
  note,
  created_at,
  updated_at
)
select
  gen_random_uuid(),
  p.id,
  coalesce(p.selected_venue_id, v.id),
  '山田 真由',
  case
    when p.status in ('confirmed', 'completed') then 'confirmed'::public.reservation_status
    when p.status = 'awaiting_reservation' then 'intent_sent'::public.reservation_status
    when p.status = 'cancelled' then 'cancelled'::public.reservation_status
    else 'pending'::public.reservation_status
  end,
  p.current_guest_count * p.budget_per_person_jpy + 5000,
  case
    when p.status in ('confirmed', 'completed') then 10000
    when p.status = 'awaiting_reservation' then 5000
    else 0
  end,
  case when p.status in ('awaiting_reservation', 'confirmed', 'completed') then p.response_deadline_at - interval '1 day' else null end,
  case when p.status in ('confirmed', 'completed') then coalesce(p.event_start_at, p.response_deadline_at + interval '3 day') - interval '2 day' else null end,
  case when p.status in ('confirmed', 'completed') then 'DP-' || right(p.slug, 1) || '-2026' else null end,
  case
    when p.status = 'awaiting_reservation' then '人数確定後に本予約予定'
    when p.status in ('confirmed', 'completed') then '着席レイアウトで確定'
    else '返信待ち'
  end,
  p.created_at + interval '4 day',
  p.updated_at
from public.plans p
join lateral (
  select id
  from public.plan_venues v
  where v.plan_id = p.id
  order by v.updated_at desc, v.rating desc
  limit 1
) v on true
where p.status <> 'draft';

insert into public.plan_memories (
  id,
  plan_id,
  title,
  summary,
  photo_url,
  spend_total_jpy,
  attendee_count,
  created_at,
  updated_at
)
select
  gen_random_uuid(),
  p.id,
  p.title || ' メモ',
  case
    when p.status = 'completed' then '参加者の紹介タイムが盛り上がり、次回は LT を 2 本入れる案が好評だった。'
    when p.status = 'confirmed' then '事前共有資料の一枚目に参加者一覧を入れると会話が始めやすい見込み。'
    else '会の目的と参加者像を再確認し、会場選びの優先順位を合わせた。'
  end,
  null,
  case when p.status in ('completed', 'confirmed') then p.current_guest_count * p.budget_per_person_jpy + 12000 else null end,
  case when p.status in ('completed', 'confirmed') then p.current_guest_count else null end,
  coalesce(p.event_end_at, p.response_deadline_at + interval '4 day'),
  coalesce(p.event_end_at, p.response_deadline_at + interval '4 day')
from public.plans p;

insert into public.plan_activities (
  id,
  plan_id,
  activity_type,
  title,
  description,
  actor_name,
  metadata,
  created_at
)
select
  gen_random_uuid(),
  p.id,
  activity.activity_type,
  activity.title,
  activity.description,
  '山田 真由',
  activity.metadata,
  activity.created_at
from public.plans p
cross join lateral (
  values
    (
      'plan_created',
      '企画を作成',
      p.title || ' を作成し、基本条件を登録しました。',
      jsonb_build_object('status', p.status, 'area', p.area),
      p.created_at
    ),
    (
      case when p.status = 'draft' then 'availability_shared' else 'venue_shortlisted' end,
      case when p.status = 'draft' then '候補日を準備' else '会場候補を整理' end,
      case when p.status = 'draft' then '候補日2件を下書きとして作成しました。' else '会場候補を2件に絞り、予算感を整理しました。' end,
      jsonb_build_object('slug', p.slug),
      p.created_at + interval '2 day'
    ),
    (
      case when p.status in ('confirmed', 'completed') then 'plan_confirmed' else 'reservation_progress' end,
      case when p.status in ('confirmed', 'completed') then '日程を確定' else '次の打ち手を更新' end,
      case when p.status in ('confirmed', 'completed') then '第一候補で確定し、参加者向け共有リンクを更新しました。' else '未回答者数と会場候補の進捗を更新しました。' end,
      jsonb_build_object('slug', p.slug, 'status', p.status),
      p.updated_at
    )
) as activity(activity_type, title, description, metadata, created_at);

insert into public.analytics_events (
  id,
  event_name,
  plan_id,
  actor_name,
  source,
  payload,
  created_at
)
select
  gen_random_uuid(),
  case when right(p.slug, 1)::int % 2 = 0 then 'share_link_copied' else 'plan_detail_viewed' end,
  p.id,
  '山田 真由',
  'web',
  case when right(p.slug, 1)::int % 2 = 0 then jsonb_build_object('channel', 'line', 'templateLabel', p.template_label) else jsonb_build_object('area', p.area, 'section', 'dashboard') end,
  p.updated_at + interval '20 minute'
from public.plans p;
