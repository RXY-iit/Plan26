/* Content for Background › Why Robot-specific?
   ─ vs 従来の Robot System  (つくば×PXT月例MTG 2026-11-30, pages「同じ問題を異なる階層で解決する」「System 2への期待と、対応するロボット事例」)
   ─ vs General-purpose Harness (referece/temp-FB/02 vs General-purpose Harness.MD)

   Every number marked DEMO is 仮データ (illustrative). Replace the values in STORY_METRICS
   with the real run logs; the page reads them from here and needs no other change. */
const STORY_METRICS = {
 demo: true,                                   // set to false once the values below are measured
 note: '仮データ · 実際の実行記録に差し替え予定',
 rows: [
  // [key, label, before (Codex), after (Robot Harness), unit, lower is better]
  ['success', 'タスク達成', '成功', '成功', '', null],
  ['time', '実行時間', 25, 4, '分', true],
  ['tokens', 'Token 消費量', 1500000, 150000, '', true],
  ['calls', 'API Call', 85, 12, '回', true],
  ['cost', 'API コスト', 3.0, 0.3, 'USD', true],
  ['human', 'Human 介入', 5, 1, '回', true],
  ['actions', 'Robot Action', 32, 8, '回', true]
 ]
};

const STORY = {
 command: {en: 'Approach the nearby box and tell me what is inside.', ja: '近くの箱に近づいて、中に何が入っているか確認して。'},

 /* ---------- Page 01 · AI Agent はここまで進化している ---------- */
 agents: [
  {k: 'codex', n: 'Codex', by: 'OpenAI', c: '#9ebdff'},
  {k: 'claude', n: 'Claude Code', by: 'Anthropic', c: '#efb879'}
 ],
 showcases: [
  {k: 'code', t: '複雑なソフトウェアの開発・修正', en: 'Software engineering', d: '大規模なリポジトリを読み、設計を理解し、修正とテストを繰り返す。'},
  {k: 'web', t: 'Web アプリケーションの自律的な構築', en: 'Autonomous web apps', d: '要件から画面・API・データベースまでを組み立て、動かして確かめる。'},
  {k: 'cube', t: '3D モデル・コンテンツの生成', en: '3D & content creation', d: 'スクリプトやツールを使い、3D モデル・図・文書を生成する。'},
  {k: 'tools', t: '複数ツールを使った長時間タスク', en: 'Long-running tool use', d: 'shell・ブラウザ・API を組み合わせ、数時間にわたる作業を続ける。'}
 ],
 abilities: ['理解', '推論', '計画', 'ツール活用'],

 /* ---------- Page 02 · Codex をそのままロボットへ ---------- */
 bridge: [
  ['Workspace', 'ソースコード · 設定 · ドキュメント'],
  ['Robot Interface', 'ROS 2 · CLI · API'],
  ['Prompt', 'User Command · AGENTS.md']
 ],
 codexSteps: [
  {t: '情報収集・タスク分析', en: 'Exploration',
   d: 'Workspace・ソースコード・システム状態・インターフェースを読み、ロボットの構成と、使える操作を一から調べる。',
   pts: ['整理されたロボット固有の知識がない', '大量の探索と分析が必要'], calls: 22, human: 0, hint: null},
  {t: '箱への接近', en: 'Approach',
   d: '少し前進 → 少し左へ → 向きを調整 → また前進。動作のたびにカメラ観察・状態確認・推論を挟む。',
   pts: ['微小移動の繰り返し', '動作ごとに観察とモデル推論'], calls: 30, human: 1, hint: null},
  {t: 'Navigation の制約との衝突', en: 'Constraint',
   d: '箱は Navigation にとって障害物。Local Costmap の Inflation Layer により、それ以上近づけない。',
   pts: ['既定の Navigation 方針とタスクの要求が衝突', 'User が「もっと近づいてよい」と再度指示'], calls: 14, human: 2,
   hint: 'もっと箱に近づいて。膨張範囲の制限は調整してもよい。'},
  {t: 'Human Hint による身体能力の活用', en: 'Human hint',
   d: 'ロボットの身体とセンサーの理解が足りず、Arm Camera の使い方を User が教える必要があった。',
   pts: ['Arm Camera で足元・近距離を見られる', 'Arm Camera で十分近いかを判断できる', 'Arm Pose を変えて箱の中を覗ける'], calls: 11, human: 1,
   hint: 'Arm Camera で箱の中を見て。Arm Pose を調整すればよい。'},
  {t: 'センサーとソフトウェアの依存関係', en: 'Dependency',
   d: 'Navigation 用の RealSense Depth Camera は観察にも使えるが、向きを変えると Navigation が依存する知覚に影響する。',
   pts: ['どのセンサーをどのモジュールが使うか', '状態を変えると他の機能に何が起きるか', 'いつ Navigation Camera ではなく Arm Camera を選ぶか'], calls: 8, human: 1,
   hint: 'Navigation Camera の向きは変えないで。'}
 ],
 issues: [
  '情報探索・推論のコストが高い',
  '動作計画・実行の効率が低い',
  'ロボットの身体・能力に対する理解が不十分',
  'ロボット固有の制約やソフトウェア間の依存関係に対する理解が不十分',
  'Human による追加指示・介入が多い',
  '判断・行動の安定性に課題がある'
 ],

 /* ---------- Page 03 · なぜ十分に能力を発揮できないのか ---------- */
 // [実機検証での課題, Harness の設計, 汎用 Harness では, Robot Harness では, Architecture module]
 mapping: [
  ['情報探索のコストが高い', 'Context Management', 'リポジトリを読み、必要に応じて全文を読み直す', 'システム知識を事前に整理し、必要な情報だけを読む', 'context'],
  ['観察と状態確認の繰り返し', 'Context · Tool Use', '細かなツール呼び出しを一つずつ', '情報取得をまとめ、不要な重複呼び出しを減らす', 'tools'],
  ['微小移動の繰り返し・実行効率が低い', 'Agent Definition · Task Delegation', 'モデルが一手ずつ操作し、結果を待つ', '下位の能力を理解し、連続動作をまとめて System 1 に委託する', 'control'],
  ['Arm Camera の使い方が分からない', 'BODY · Smart Robot Skill', 'ツールの使い方の説明', '身体構造・カメラの視野・Pose・能力の境界を定義する', 'skill'],
  ['Camera と Navigation の依存関係を知らない', 'Robot-specific Knowledge', '—', 'ハードウェア・ソフトウェア・能力の間の関係と制約を定義する', 'instructions'],
  ['Navigation の制約と User Command の衝突', 'Safety & Control', 'サンドボックスと権限確認', '実行の境界・権限・タスクの検収を明確にする', 'goal'],
  ['User のヒントが何度も必要', 'Agent Skill · Memory', '会話の記憶・汎用の手順', '能力を使いこなす知識と、再利用できる過去の経験を渡す', 'memory'],
  ['目標とタスク要求の確認が必要', 'Human Interface', 'テキストでのやり取り', '画像・選択肢・ポップアップで User Intent を効率よく確かめる', 'human']
 ],

 /* ---------- Page 04 · Robot Harness で何が変わるか ---------- */
 harnessSteps: [
  {t: 'タスク理解・計画', en: 'Plan',
   d: 'User Command を分析し、達成すべき目標を先に整理する。BODY・Smart Robot Skill・Context から、身体能力と下位の実行の仕組みを理解しているので、ソースコードを調べ直さない。',
   pts: ['目標の箱を確かめる', '箱の近くへ移動する', '距離に応じてさらに近づく', '箱の中を見るカメラを選ぶ', '結果を報告する'], calls: 2, human: 0},
  {t: 'Human との目標確認', en: 'Confirm',
   d: '観察ツールで現在の画像を取り、Dashboard の Human Interface に示す。目標・接近の程度・必要な権限をまとめて一度に確認する。',
   pts: ['「この箱を確認するという認識でよろしいですか？」'], calls: 2, human: 1},
  {t: '効率的な接近・動作委譲', en: 'Delegate',
   d: '箱のおおよその位置から Waypoint を設定し、Navigation で一度に近くまで移動。System 1 が独立して実行し、必要なときだけ Trigger で再び介入する。',
   pts: ['Waypoint で一度に移動', '到着後、許可された範囲で Relative Movement で微調整'], calls: 3, human: 0},
  {t: '身体能力を活用した観察', en: 'Observe',
   d: '目標の位置・箱の高さ・カメラの視野・身体構造から、観察の手段を自ら選ぶ。Navigation Camera の制約を理解し、Arm Camera と Arm Pose / Lift で角度を作る。',
   pts: ['どのカメラを使うかの指示が不要', 'Arm Pose / Lift で覗き込む'], calls: 3, human: 0},
  {t: '結果確認・報告', en: 'Verify',
   d: '最後に取得した画像で元のタスクを満たしたかを確かめ、箱の中身を User に報告する。',
   pts: ['明確な目標と検収条件で完了を判定'], calls: 2, human: 0}
 ],
 timelineBefore: ['情報探索', '分析', '観察', '微小移動', '状態確認', '観察', '分析', '微小移動', 'Human Hint', '再分析', '移動制約', 'Human 確認', '再計画', '微小移動', 'Camera 変更', '観察', '完了'],
 timelineAfter: ['タスク理解・計画', 'Human 確認', 'Navigation・動作委譲', '近距離調整・Arm Camera で観察', '結果確認・報告'],
 humanIn: {before: [8, 11, 13], after: [1]},     // indices of Human events in the timelines above
 qualitative: [
  ['タスク計画', '逐次に分析して実行', '全体を計画し、必要に応じて調整'],
  ['身体・能力の理解', 'コード調査と Human Hint で獲得', 'BODY・Smart Robot Skill から獲得'],
  ['動作の実行', '下位の動作に頻繁に介入', 'System 1 に適切に委託'],
  ['制約への対応', '制限に当たってから再調査', '実行の境界と権限を事前に理解'],
  ['Human Interaction', '実行中に指示を何度も補足', '目標と要求を最初にまとめて確認'],
  ['結果の確認', 'モデルの自己判断が中心', '明確な目標と検収の仕組み']
 ],
 conclusion: '汎用 AI Agent の知能をロボット上で十分に発揮させるには、ロボット固有の身体・能力・制約・実行環境に合わせた Harness の設計が重要である。'
};

/* ---------- vs 従来の Robot System ---------- */
const TRAD_STORY = {
 expectations: [
  {n: '01', t: '知識の汎化', d: '停止線で得た使い方を、箱の手前で止まる課題へ。', c: 'B'},
  {n: '02', t: '能力の組み合わせによる新たな戦略の生成', d: '観察・移動・Navigation を組み合わせて解決策を作る。', c: 'A'},
  {n: '03', t: '実行時の環境適応', d: '能力の限界を踏まえ、実行中に戦略を組み直す。', c: 'A'},
  {n: '04', t: '経験の蓄積と転用', d: '結果を評価して知識を更新し、不要な推論や動作を減らす。', c: 'B'}
 ],
 caseA: {k: 'A', t: 'フォークリフト付近からの Navigation', note: '能力の制約・ヒントを共有し、別の Robot Skill で状態を変える。',
  shots: [['media/case-a1-forklift.jpg', '① ナビが難しい位置'], ['media/case-a2-observe.jpg', '② 観察・移動・旋回'], ['media/case-a3-resume.jpg', '③ 条件を整え再開']]},
 caseB: {k: 'B', t: '停止線での停止から、箱への接近へ', note: '指示の解釈・Depth Camera の使用経験を蓄積し、類似課題に転用。',
  shots: [['media/case-b1-r1-stopline.jpg', 'R1 · 06 番棚の停止線'], ['media/case-b2-r2-stopline.jpg', 'R2 · 05–06 番棚 · 停止線'], ['media/case-b3-r3-box.jpg', 'R3 · 04–05 番棚横 · 箱'], ['media/case-b4-r4-box.jpg', 'R4 · 06 番棚前の箱']]}
};
