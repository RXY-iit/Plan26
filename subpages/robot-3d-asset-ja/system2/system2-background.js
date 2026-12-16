/* Research records used by the Background chapter. */
const backgroundResearch = {
 agentHistory:[
  {y:'1980s〜',t:'Autonomous Robot',d:'行動ベースロボティクス。センサー情報に基づき、物理環境で自律的に行動するロボット。'},
  {y:'1990s〜',t:'Intelligent Agent',d:'自律性・反応性・能動性を備えた知的システムとして Agent を体系化。'},
  {y:'2000–2010s',t:'Multi-Agent · Autonomous Systems',d:'複数 Agent の協調、計画、意思決定、強化学習の発展。'},
  {y:'2022–2023',t:'LLM-based Agent',d:'大規模言語モデルを推論・意思決定の中心に。Tool Use・ReAct・Planning。',hl:true},
  {y:'2024–2025',t:'Agentic Systems · Agent SDK',d:'動的なタスク実行、ツール利用、Memory、Orchestration の実用化。',hl:true},
  {y:'2025–2026',t:'Agent Harness · Harness Engineering',d:'モデルの能力だけでなく、それを引き出すモデル外部の実行基盤の設計が重視される。',hl:true}
 ],
 agentFields:[
  ['一般社会','人間の代理として行動する主体','代理・目的達成'],
  ['従来の AI','環境を認識し、行動する主体','認識・判断・行動'],
  ['ロボティクス','物理環境において自律的に行動する主体','身体・センサー・制御'],
  ['Multi-Agent Systems','独立して判断し、他の主体と相互作用する存在','自律性・協調'],
  ['強化学習','環境と相互作用し、報酬に基づいて行動する主体','Policy・Reward'],
  ['生成 AI','LLM を用いて動的にタスクを遂行するシステム','推論・Tool Use・Planning'],
  ['AI 産業界','モデルと実行基盤を組み合わせた自律的なシステム','Model・Harness・Runtime']
 ],
 agentRefs:[
  ['1995','Wooldridge & Jennings','Intelligent Agents: Theory and Practice — 自律性・反応性・能動性の体系化'],
  ['1996','Franklin & Graesser','Is it an Agent, or just a Program? — Autonomous Agent と一般的なプログラムの違い'],
  ['2010','Russell & Norvig','Artificial Intelligence: A Modern Approach, Ch.2 — 環境の認識と行動に基づく Agent'],
  ['2024','Anthropic','Building Effective Agents — Workflow と LLM-based Agent の区別'],
  ['2026','OpenAI','A Practical Guide to Building AI Agents — Model・Tools・Instructions による構成']
 ],
 harnessMeanings:[
  ['Wiring Harness','ロボティクス・電気工学','配線をまとめた構成部品'],
  ['Test Harness','ソフトウェア工学','テストを実行・評価するための基盤'],
  ['Agent Harness','生成 AI','モデルを用いてタスクを実行するための外部基盤'],
  ['Robot Agent Harness','本研究での定義','モデルの推論能力とロボットの実行能力を接続・管理する基盤']
 ],
 terms:[
  ['Robot Agent','環境を認識し、判断し、行動するロボットシステム'],
  ['System 0','モーター制御・実時間制御などの基盤。身体の状態を取得し、制御を支える'],
  ['System 1','ROS 2・Robot Skill・Mission・Nav2 などで、タスクを実行し局所的に判断する層（旧 Lower Side Agent）'],
  ['System 2','LLM と Harness による理解・推論・高次の判断（旧 Upper Side Agent）'],
  ['Foundation Model','System 2 の推論能力を提供するモデル'],
  ['Robot Agent Harness','System 2 におけるモデル外部の実行基盤'],
  ['Agent Skill','Agent に判断方法や能力の使い方を提供する知識'],
  ['Robot Skill','再利用可能な能力単位。独立した層は必須ではなく、Nav2 などの既存機能・制御インターフェースで構成する'],
  ['Tools','Agent が情報取得や機能呼び出しを行うためのインターフェース']
 ],
 industryRefs:[
  ['Anthropic','Effective Harnesses for Long-running Agents（2025）','長時間のタスク遂行・状態管理・セッション間の継続性'],
  ['OpenAI','Agents API – Architecture','Model・Tool Loop・Session を管理する Harness の役割'],
  ['OpenAI','Agents API – Overview','Context 管理・Skills・実行環境・Orchestration・Recovery'],
  ['OpenAI','Agent Definitions','Model・Instructions・Tools・Guardrails の構成']
 ],
 roboticsPapers:[
  {d:'2026.06',n:'Harness Engineering for Physical AI',u:'https://arxiv.org/abs/2606.09416',r:'Robot Middleware を Harness Layer として位置づける。安全性・制御権・実行管理'},
  {d:'2026.08',n:'Thea — Towards the Harness of Embodied Agents',u:'https://arxiv.org/abs/2608.11246',r:'Scene Graph as Context、Evaluation as Exit Codes'},
  {d:'2026.09',n:'RegenHarness',u:'https://arxiv.org/abs/2609.27612',r:'Robot Skill の実行・結果検証・異常復旧・RSI を統合'},
  {d:'2026.09',n:'HarnessPAI',u:'https://arxiv.org/abs/2609.29166',r:'実行経験に基づきプログラムや Skill を改善'},
  {d:'2026.09',n:'DynaHarness',u:'https://arxiv.org/abs/2609.40306',r:'高速系と低速系の協調、実行監視、失敗の帰属と改善'},
  {d:'2026.10',n:'RoboHarness',u:'https://arxiv.org/abs/2610.14018',r:'Coding Agent の Workspace 形式で Robot Agent Harness を構成'},
  {d:'2026.11',n:'Beyond the Model: Harness Software for Embodied Agents（Survey）',u:'https://www.preprints.org/manuscript/202611.1642',r:'計画・Skill 獲得・記憶・監視・自己進化の五側面で整理'}
 ],
 naming:[
  ['名称','Robot Agent Harness','LLM-based Adaptive Robot Agent Architecture'],
  ['主な関心','どのように構築するか','どのような能力を実現できるか'],
  ['研究対象','実行基盤','知的システム全体'],
  ['技術的要素','Tools・Skills・Memory・Runtime','推論・判断・適応・能力の構成'],
  ['成果','実装・システム設計','仮説・手法・実験検証'],
  ['適用場面','技術紹介・産業連携','論文・学会・研究議論']
 ],
 /* ② vs traditional robot system */
 tradFlow:['Navigation Failure','事前定義された Recovery Logic','Spin / BackUp / Clear Costmap','再試行・失敗判定'],
 harnessFlow:['Navigation Failure','System 2：状況・原因の分析','解決戦略の生成・Skill の選択','実行・観察・評価・再判断'],
 tradCompare:[
  ['判断基準','事前定義された条件','状況・目的・文脈'],
  ['Recovery','既定の行動戦略','動的な戦略生成'],
  ['環境理解','主に幾何学的・数値的情報','幾何学的情報＋意味的理解'],
  ['能力の利用','事前定義された組み合わせ','状況に応じた組み合わせ'],
  ['未知の状況','想定された範囲で対応','推論による対応を試みる'],
  ['経験の活用','開発者による機能改良など','Memory・Skill を通じた経験の再利用']
 ],
 causes:[
  {c:'人が通路を塞いでいる',s2:'待機し、人の移動を観察する',tag:'動的'},
  {c:'段ボール箱が置かれている',s2:'迂回する、または安全に動かせるか判断する',tag:'静的'},
  {c:'ドアが閉まっている',s2:'開閉する能力があるかを確認し、なければ Human に依頼する',tag:'環境'},
  {c:'通路が狭い',s2:'姿勢を調整する、Planner を変更する',tag:'幾何'},
  {c:'誤検出された障害物',s2:'センサーと costmap の状態を確認し、地図の更新を待つ',tag:'センサー'},
  {c:'工事による通行止め',s2:'別の経路や、タスクを達成する別の方法を検討する',tag:'意味'}
 ],
 /* ② vs general-purpose harness */
 maturity:[
  {n:'General Agent Harness',m:'相対的に成熟',c:'#9ebdff',items:['Agent Loop','Tool Use','Memory','Skill Loading']},
  {n:'Traditional Robot Executive',m:'長期の蓄積',c:'#8be0ce',items:['Behavior Tree','TAMP','タスクスケジューリング','異常復旧']},
  {n:'LLM-based Robot Harness',m:'発展中',c:'#b6a2ff',items:['自律的な介入','物理 Context 管理','能力の理解','経験による改善']}
 ],
 generalVsRobot:[
  ['作業の対象','ファイル・コード。読み直せて、元に戻せる','物理環境。変化し、部分的にしか見えず、元に戻せない'],
  ['時間','待っても状態は変わらない','時間とともに状況が変わる。証拠に時効がある'],
  ['観測','テキストとして完全に取得できる','画像・Depth・LiDAR・costmap。ノイズ・遅延・視点に依存'],
  ['行動の結果','失敗しても再実行できる','衝突などの物理的リスク。二重の指令は危険'],
  ['完了の判定','テストやビルドで確かめられる','位置誤差や最後の観測で物理的に確かめる'],
  ['制御権','単独で作業する','既存の制御系・人と共有。制御取得と解放が必要'],
  ['能力の知識','ツールの使い方','身体能力の前提・限界・組み合わせ'],
  ['起動','ユーザーが呼んだときに動く','異常の検出に応じて、必要なときだけ介入する']
 ],
 mechanisms:[
  {n:'Robot Skill / Tool 管理',gap:'ツールは単なる関数呼び出し',ours:'10 の集約入口が Mission / RoboSkill / ROS を呼ぶ。実行前にパラメータを検証',open:'異なる種類の能力をどう統一するか',node:'tools'},
  {n:'Physical Context',gap:'必要なら全文を読み直せる前提',ours:'観察ツールで必要時に取得、5 秒キャッシュと fresh / stale の区別、ROI と画像の結び付け、画像は直近 2 回分',open:'どの物理情報を、いつ渡すべきか',node:'context'},
  {n:'Physical Safety',gap:'サンドボックスで隔離できる',ours:'制御リース、1 応答 1 動作、≤1 m / 90° / 3 m、emergency_stop。安全系は推論に依存させない',open:'不確かな LLM の判断をどう制約するか',node:'lease'},
  {n:'Execution Verification',gap:'テストが通れば完了',ours:'統一した検収契約、新しい map 位置での誤差、最後の動作後の証拠',open:'物理タスクの完了をどう確実に判定するか',node:'verify'},
  {n:'Intervention Management',gap:'常にユーザーが呼び出す',ours:'Trigger の条件、Human の開始確認、分析と制御取得の分離',open:'いつ介入し、いつ退き、いつ介入しないか',node:'trigger'},
  {n:'Capability Awareness',gap:'—',ours:'BODY.md と Smart-RoBoskill で身体能力の前提と限界を渡す',open:'能力の適用条件と境界をどう理解させるか',node:'skills'},
  {n:'Experience Evolution',gap:'会話の記憶',ours:'Run / Execution / Attempt の記憶、長期記憶は未審査扱い、正式 Skill は自動で書き換えない',open:'経験の蓄積と、改善の効果をどう検証するか',node:'memory'}
 ],
 /* research question */
 cases:[
  {n:'同じ Failure に、異なる原因',p:'同一の Failure Code に対して、環境の意味的な違いを理解し、異なる解決戦略を生成できるか。'},
  {n:'能動的な情報収集',p:'移動や視点の変更を、タスクの手段だけでなく情報を得る手段として使えるか。'},
  {n:'状況に応じたアルゴリズムの選択',p:'Controller / Planner の切り替え、許可された範囲の調整、位置を変えての再アプローチを選べるか。'},
  {n:'異なる Robot Skill の組み合わせ',p:'Perception・Manipulation・Navigation を組み合わせ、個別のサブシステムを超えて問題を解けるか。'},
  {n:'タスク目的の再解釈',p:'Navigation Goal と Mission Goal を区別し、目的を保ったまま実行方法を変えられるか。'},
  {n:'失敗経験の蓄積と再利用',p:'介入の記録を次の判断と下位 Skill の改善に生かせるか。記録だけでは自己改善ではない。'}
 ],
 directions:[
  ['A','When to Use Harness','いつ Harness を使うか','LLM に常に制御させるのではなく、従来のシステムで十分なときと、追加の推論が必要なときを見極める。介入のコスト・成功率・応答時間・保守コストの関係。'],
  ['B','How to Use Existing Capabilities','既存の能力をどう使うか','より強い Navigation Skill を学習するのではなく、Agent が既存の能力の前提・限界・使い方を理解して組み合わせる。'],
  ['C','How to Improve Through Experience','経験からどう改善するか','System 2 の介入記録を Agent Skill の改善、Robot Skill の拡張、下位の保守の根拠に変え、その効果を検証する。']
 ],
 projects:[
  {n:'OpenRAL',u:'https://github.com/OpenRAL/openral',t:'S1 / S2 構成。ROS2・Nav2・MoveIt2・VLA・安全機構を一つの Runtime に統合',k:'完全な S1/S2 Runtime'},
  {n:'PhyAgentOS',u:'https://github.com/PhyAgentOS/PhyAgentOS-core',t:'上位の認知計画と下位の物理実行を分離。状態ファイル・実行検証・履歴記憶',k:'Memory・認知と実行の分離'},
  {n:'RoboHarness',u:'https://github.com/BinceQu/RoboHarness',t:'Coding Agent の Workspace の形でロボットの能力を整理',k:'Skill と Workspace'},
  {n:'Uni-Robot-Agent',u:'https://github.com/Open-RUA/uni-robot-agent',t:'Claude Code・Codex などの Agent Runtime を統一インターフェースでロボットに接続',k:'多ロボット・Dashboard'},
  {n:'ROSClaw',u:'https://github.com/ros-claw/rosclaw',t:'Agent と実機の間に、権限・安全確認・実行記録を持つ制御された実行層を置く（Alpha）',k:'Guardrails・Tracing'}
 ]
};

/* ---------- Background & Motivation: three views, each readable without scrolling ---------- */
const system2Background = (() => {
 const R = backgroundResearch, {esc, tip, flip, rise, link} = S2UI;
 const ref = (a, t, p, u) => ({a, t, p, u});
 const REF = {
  brooks: ref('Brooks 1991', 'Intelligence without Representation', '表象に頼らず、知覚と行動の層を重ねて自律的な振る舞いを作る。行動ベースロボティクスの代表的な論文。', 'https://people.csail.mit.edu/brooks/papers/representation.pdf'),
  wj: ref('Wooldridge & Jennings 1995', 'Intelligent Agents: Theory and Practice', '自律性・反応性・能動性・社会性で Agent を整理した。', 'https://www.cs.ox.ac.uk/people/michael.wooldridge/pubs/ker95.pdf'),
  fg: ref('Franklin & Graesser 1996', 'Is it an Agent, or just a Program?', 'Autonomous Agent と一般的なプログラムの違いを定義した。', 'https://doi.org/10.1007/BFb0013570'),
  aima: ref('Russell & Norvig', 'Artificial Intelligence: A Modern Approach, Ch.2', 'センサーで環境を認識し、アクチュエータで働きかける存在を Agent とする。この定義では LLM のない自律移動ロボットも Agent。', 'https://aima.cs.berkeley.edu/'),
  mas: ref('Shoham & Leyton-Brown 2008', 'Multiagent Systems', '複数の主体が相互作用し、分散した環境で意思決定する仕組みを体系化した。', 'https://www.cambridge.org/core/books/multiagent-systems/B11B69E0CB9032D6EC0A254F59922360'),
  react: ref('Yao et al. 2023', 'ReAct: Synergizing Reasoning and Acting in Language Models', '推論・行動・観測を交互に繰り返す枠組み。LLM-based Agent の基本形。', 'https://arxiv.org/abs/2210.03629'),
  bea: ref('Anthropic 2024', 'Building Effective Agents', '事前に定義された流れに従う Workflow と、LLM が手順とツール利用を自ら決める Agent を区別した。', 'https://www.anthropic.com/research/building-effective-agents'),
  oai: ref('OpenAI', 'A Practical Guide to Building AI Agents', 'Model・Tools・Instructions による Agent の構成。外部ツールの利用と結果に基づく修正。', 'https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/'),
  ehla: ref('Anthropic 2025', 'Effective Harnesses for Long-running Agents', '状態と成果物を引き継ぎ、複数のセッションをまたいで作業を続ける Harness の構成。', 'https://www.anthropic.com/research/effective-harnesses-for-long-running-agents'),
  hepa: ref('2026.06 · preprint', 'Harness Engineering for Physical AI', 'Robot Middleware を Harness Layer として位置づけ、安全性・制御権・実行管理を扱う。', 'https://arxiv.org/abs/2606.09416')
 };
 const refChip = (r, label) => `<span class="rchip"${tip(`<small>${esc(r.a)}</small><b>${esc(r.t)}</b><p>${esc(r.p)}</p>${link('原典を開く', r.u)}`)}>${esc(label || r.a)}</span>`;

 const TIMELINE = [
  {y:'1986–91', t:'Autonomous Robot', d:'知覚と行動のループで、物理環境を自律的に動く', refs:['brooks']},
  {y:'1995–96', t:'Intelligent Agent', d:'自律性・反応性・能動性で Agent を定義', refs:['wj','fg','aima']},
  {y:'2000s', t:'Multi-Agent · Autonomous Systems', d:'協調・計画・意思決定・強化学習', refs:['mas']},
  {y:'2022–23', t:'LLM-based Agent', d:'LLM が推論と行動を交互に行い、ツールを使う', refs:['react'], hl:true},
  {y:'2024–25', t:'Agentic Systems · Agent SDK', d:'Workflow と Agent の区別、構成の実用化', refs:['bea','oai'], hl:true},
  {y:'2025–26', t:'Agent Harness', d:'モデル外部の実行基盤の設計が重視される', refs:['ehla','hepa'], hl:true}
 ];
 const PRODUCTS = [
  ['Codex', 'https://github.com/openai/codex', 'OpenAI のコーディング Agent（CLI / IDE）。リポジトリを読み、コマンドを実行し、変更を提案する。'],
  ['Claude Code', 'https://code.claude.com/docs/en/overview', 'Anthropic のコーディング Agent。AGENTS.md 系の指示・Skills・ツール権限・Context 圧縮を持つ。'],
  ['OpenClaw', 'https://github.com/openclaw/openclaw', 'オープンソースの個人向け Agent。メッセージアプリや各種サービスとつながり、長期記憶と Skills を持つ。']
 ];
 const MECH = [
  {n:'Agent Skill / Knowledge', c:'必要な知識を選び、判断時に渡す', g:'リポジトリ規約・作業手順・参照資料', r:'身体能力の前提・限界・組み合わせ方（BODY.md・Smart-RoBoskill）'},
  {n:'Tool Use', c:'呼び出しを実行し、結果を返す', g:'ファイル操作・shell・API。失敗しても再実行できる', r:'観測・移動・操作。元に戻せないため実行前に検証し、1 応答 1 動作'},
  {n:'Context Management', c:'入力を選び、順序を決めて組み立てる', g:'履歴の圧縮・指示・トークン予算', r:'観測の時刻と視点、画像の保持数、最新の Plan と検収条件'},
  {n:'Memory Management', c:'作業状態と経験を保存し、必要時に取り出す', g:'会話履歴・長期記憶・検索・要約', r:'Run / Execution / Attempt の階層、証拠の参照、未審査の経験の分離'},
  {n:'Runtime / Control', c:'反復処理と実行の境界を管理する', g:'Agent Loop・タイムアウト・権限の確認', r:'いつ介入するか、制御権の制御取得と解放、停止、物理的な完了の検証'}
 ];
 const CTX_ITEMS = [['Instructions','Workspace'],['Task','Trigger'],['Memory','Memory'],['Knowledge','Agent Skill'],['Tool Schema','Tool Use'],['Tool Results','Tool Use']];
 const ICON = {
  code:'<path d="M8 7 3 12l5 5M16 7l5 5-5 5M14 4l-4 16"/>', cube:'<path d="M12 3 4 7.5v9L12 21l8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>', doc:'<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7"/>',
  robot:'<rect x="5" y="8" width="14" height="10" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01"/>', nav:'<path d="M4 11 20 4l-7 16-2-7z"/>',
  eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', hand:'<path d="M8 13V5a1.5 1.5 0 0 1 3 0v6M11 10V4a1.5 1.5 0 0 1 3 0v6M14 10V5.5a1.5 1.5 0 0 1 3 0V14a6 6 0 0 1-6 6h-1a5 5 0 0 1-4-2l-3-4a1.5 1.5 0 0 1 2.3-2L8 14"/>'
 };
 const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;

 const TABS = [
  {n:'Overview', s:'全体像と研究の問い', a:'ロボットの知能（LLM）と身体（既存の Robot System）をつなぐ実行基盤を作り、未知の状況でもタスクをやり遂げられるかを問う。'},
  {n:'Why “Robot Harness”?', s:'なぜ Robot Harness と呼ぶのか', a:'Agent = Harness + LLM。本システムは LLM の外側で知識・状態・ツール・実行を管理する Harness そのもの。'},
  {n:'Why Robot-specific?', s:'なぜロボット専用の Harness が必要か', a:'推論によって従来の Robot System の限界を越え、物理世界に合わせた設計で汎用 Harness より効率よく動かす。'}
 ];
 const tags = (i, big) => `<nav class="cx-tags${big ? ' big' : ''}" role="tablist" aria-label="Background &amp; Motivation">${TABS.map((t, k) =>
  `<button class="cx-tag" role="tab" data-key="bg${k}" data-cx-tab="${k}" aria-selected="${i === k}"><i>0${k + 1}</i><span><b>${t.n}</b><small>${t.s}</small>${big && k ? `<em>${t.a}</em>` : ''}</span>${big && k ? '<u>↗</u>' : ''}</button>`).join('')}</nav>`;

 /* ---- media slots: put files in system2/media/ and set src (jpg/png/webp, or mp4/webm for video) ---- */
 const MEDIA = {
  favorable:  {src:'', cap:'正常に完了', meta:'4倍速・約9秒', c:C.mint},
  unfavorable:{src:'', cap:'脱出が困難', meta:'4倍速・約48秒', c:C.orange},
  solved:     {src:'', cap:'解決の実行例', meta:'4倍速・約48秒', c:C.mint}
 };
 function media(k) {
  const m = MEDIA[k];
  const body = !m.src ? `<div class="ph">${sceneSVG(k)}<span>画像・動画を追加予定</span></div>`
   : /\.(mp4|webm)$/i.test(m.src) ? `<video src="${m.src}" autoplay muted loop playsinline></video>` : `<img src="${m.src}" alt="${esc(m.cap)}">`;
  return `<figure class="media" style="--c:${m.c}">${body}<figcaption><b>▶ ${m.cap}</b><span>${m.meta}</span></figcaption></figure>`;
 }
 /* simple top view: two shelves, a pallet obstacle, the robot */
 function sceneSVG(k) {
  const ob = k === 'favorable' ? '<rect x="66" y="22" width="20" height="16" rx="2" class="ob"/>' : '<rect x="48" y="40" width="26" height="20" rx="2" class="ob"/>';
  const path = k === 'favorable' ? '<path d="M60 78 V22" class="pa"/>' : k === 'unfavorable' ? '<path d="M60 78 q-6 -6 0 -12 q6 -6 0 -12 q-6 -6 0 -6" class="pa bad"/>' : '<path d="M60 78 V68 H84 V24" class="pa"/>';
  return `<svg viewBox="0 0 120 92" aria-hidden="true"><rect x="10" y="12" width="26" height="70" rx="3" class="sh"/><rect x="88" y="12" width="26" height="70" rx="3" class="sh"/>${ob}${path}<rect x="54" y="76" width="12" height="10" rx="2" class="rb"/></svg>`;
 }
 /* route sketches from the earlier slides: A control, B planner, C strategy */
 function routeSVG(kind) {
  const p = {
   A:'<path d="M48 120 C48 96 56 92 64 80 C70 70 70 50 70 26" class="rt"/>',
   B:'<path d="M48 120 h14 V26" class="rt dash"/>',
   C:'<path d="M48 120 h22 V26" class="rt"/><circle cx="70" cy="120" r="4" class="rtd"/>'
  }[kind];
  return `<svg class="route" viewBox="0 0 120 140" aria-hidden="true"><rect x="6" y="6" width="108" height="128" rx="8" class="fr"/><rect x="16" y="44" width="22" height="56" rx="2" class="sh"/><rect x="82" y="44" width="22" height="56" rx="2" class="sh"/>${p}<circle cx="70" cy="20" r="5" class="gl"/><rect x="40" y="112" width="16" height="16" rx="3" class="rb"/><path d="M46 116l5 4-5 4z" fill="#fff"/></svg>`;
 }

 /* ---- 01 Overview ---- */
 function overview() {
  return `<div class="cx-hero">
   <div class="cx-kicker rise">MIND &amp; BODY · SYSTEM 2</div>
   <h1 class="cx-h1 rise">Robot Agent<br><em>Harness.</em></h1>
   <p class="cx-sub rise">ロボットの知能と身体をつなぐ実行基盤</p>
   <p class="cx-lede rise">大規模言語モデルの判断を、既存ロボットの身体能力と安全な実行の仕組みにつなぐ。現実の環境で、状況に応じてタスクをやり遂げるための研究。</p>
   ${tags(0, true)}
   <div class="cx-rq rise"><small>研究の問い</small>未知の状況や異常に対して、開発者が個別の解決手順を事前に設計しなくても、LLM と Robot Agent Harness が既存のロボット能力を選び・組み合わせ、タスクを遂行できるか。</div>
  </div>`;
 }

 /* ---- left-column sub navigation ---- */
 const EQ = [
  {k:'agent', c:C.blue, s:'ROBOT AGENT', n:'Agent', d:'環境を認識し、判断し、行動する主体', ok:'System 2 を持つロボットは Agent の定義を満たす'},
  {k:'harness', c:C.mint, s:'本研究の対象 · モデルの外側', n:'Harness', d:'知識・状態・ツール・実行を管理する仕組み', ok:'本システムは Harness の要素をすべて備える'},
  {k:'llm', c:C.purple, s:'FOUNDATION MODEL', n:'LLM', d:'Context から判断と呼び出しを生成する', ok:'LLM は Context を受け取り、判断するだけ'}
 ];
 const THEMES = [
  {c:C.mint, n:'Reasoning Capability', vs:'vs 従来の Robot System', d:'決められた Recovery から、状況に応じた対応へ。'},
  {c:C.gold, n:'Efficiency &amp; Cost', vs:'vs General-purpose Harness', d:'何を渡し、いつモデルを呼ぶかを、ロボットに合わせて決める。'}
 ];
 const eqb = (e, j, on) => `<button class="eqb" data-bg-sub="${j}" aria-pressed="${on}" style="--c:${e.c}"><small>${e.s}</small><b>${e.n}</b><span>${e.d}</span><em>✓ ${e.ok}</em></button>`;
 function sideName(sel) {
  return `<p class="bg-q">Agent ＝ Harness ＋ LLM<span>ブロックを選ぶと右に詳細</span></p>
   <div class="eqv">${eqb(EQ[0], 0, sel === 0)}<div class="eqop">＝</div>
    <div class="eqgroup"><span class="eqlab">System 2</span>${eqb(EQ[1], 1, sel === 1)}<div class="eqop">＋</div>${eqb(EQ[2], 2, sel === 2)}</div></div>`;
 }
 function sideRobot(sel) {
  return `<p class="bg-q">二つの比較から<span>ブロックを選ぶと右に詳細</span></p>
   <div class="thv">${THEMES.map((t, j) => `<button class="eqb th" data-bg-sub="${j}" aria-pressed="${sel === j}" style="--c:${t.c}"><i>0${j + 1}</i><b>${t.n}</b><small>${t.vs}</small><span>${t.d}</span></button>`).join('')}</div>`;
 }

 /* ---- 02-a Agent ---- */
 function agentDetail() {
  const timeline = TIMELINE.map(t => `<li class="${t.hl ? 'hl' : ''}"><span class="y">${t.y}</span><div><b>${t.t}</b><span class="refs">${t.refs.map(k => refChip(REF[k])).join('')}</span><span class="d">${t.d}</span></div></li>`).join('');
  const fields = R.agentFields.map(([f, d, e]) => `<tr class="${f === 'ロボティクス' || f === 'AI 産業界' ? 'hl' : ''}"><th>${f}</th><td>${d}</td><td><em>${e}</em></td></tr>`).join('');
  const fit = [
   ['認識', 'observe_environment・robot_status で画像・Depth・LiDAR・状態を取得'],
   ['判断', 'LLM が Context から状況と原因を推論し、次の手を決める'],
   ['行動', 'robot_action で System 1 の移動・知覚・操作を呼び出し、委託する'],
   ['自律性', 'Trigger で自ら介入し、人の逐次指示なしにタスクを進める'],
   ['目的指向', 'Goal と検収条件を持ち、物理的な証拠で完了を確かめる'],
   ['構成', 'Model ＋ Harness ── AI 産業界の Agent の定義と同じ形']
  ].map(([k, v]) => `<div><i>✓</i><b>${k}</b><span>${v}</span></div>`).join('');
  return `<article class="dt" style="--c:${C.blue}">
   <div class="dt-h"><small>AGENT · Agent とは何か</small><h3>Agent ── 環境を認識し、判断し、行動する主体</h3><p>Agent は LLM より古い概念。ロボティクスでは、LLM のない自律移動ロボットもすでに Agent である。</p></div>
   <div class="dt-g g2">
    <section class="pane"><h4>Agent の系譜 <em>文献にカーソルで要点とリンク</em></h4><ol class="tl">${timeline}</ol></section>
    <section class="pane"><h4>分野ごとの定義</h4><table class="ftab"><thead><tr><th>分野</th><th>Agent とは</th><th>重視する要素</th></tr></thead><tbody>${fields}</tbody></table>
     <p class="take">LLM はロボットを初めて Agent にするのではない。既存の Robot Agent に、推論と適応の能力を加える。</p></section>
   </div>
   <section class="fit"><h4><span>だから ①</span> System 2 を持つロボットは Agent の定義を満たす</h4><div class="fitg">${fit}</div></section>
  </article>`;
 }

 /* ---- 02-b Harness ---- */
 function harnessDetail() {
  const products = PRODUCTS.map(([n, u, d]) => `<a class="pchip" href="${u}" target="_blank" rel="noopener noreferrer"${tip(`<b>${n}</b><p>${esc(d)}</p>${link('公式ページ', u)}`)}>${n} ↗</a>`).join('');
  const related = R.projects.slice(0, 3).map(p => `<a class="pchip robot" href="${p.u}" target="_blank" rel="noopener noreferrer"${tip(`<small>関連プロジェクト · ${esc(p.k)}</small><b>${esc(p.n)}</b><p>${esc(p.t)}</p>${link('GitHub', p.u)}`)}>${p.n} ↗</a>`).join('');
  const rows = MECH.map(m => `<div class="hrow"><p class="g">${m.g}</p><div class="hm"><b>${m.n}</b><small>${m.c}</small></div><p class="r">${m.r}</p></div>`).join('');
  const words = R.harnessMeanings.map(([n, f, d], i) => `<div class="${i === 3 ? 'own' : ''}"><small>${f}</small><b>${n}</b><span>${d}</span></div>`).join('<i>→</i>');
  const industry = R.industryRefs.map(([org, t, rel], i) => {
   const u = ['https://www.anthropic.com/research/effective-harnesses-for-long-running-agents', 'https://openai.github.io/openai-agents-python/running_agents/', 'https://developers.openai.com/tracks/building-agents', 'https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/'][i];
   return `<span class="echip"${tip(`<small>${esc(org)}</small><b>${esc(t)}</b><p>本研究との関連：${esc(rel)}</p>${link('資料を開く', u)}`)}>${esc(org)} · ${esc(t.replace(/（.*?）/, ''))}</span>`;
  }).join('');
  const papers = R.roboticsPapers.map(p => `<span class="echip robot"${tip(`<small>${esc(p.d)} · preprint を含む</small><b>${esc(p.n)}</b><p>${esc(p.r)}</p>${link('論文を開く', p.u)}`)}>${esc(p.n.split(/[:—（]/)[0].trim())}</span>`).join('');
  const naming = `<div class="kvt">${R.naming.slice(1).map(([k, a, b]) => `<b>${k}</b><span>${a}</span><span>${b}</span>`).join('')}</div>`;
  return `<article class="dt" style="--c:${C.mint}">
   <div class="dt-h"><small>HARNESS · 本研究の対象</small><h3>Harness ── モデルの外側で、知識・状態・ツール・実行を管理する仕組み</h3><p>Agent ＝ Model ＋ Harness。Codex や Claude Code も同じ構成で、違うのは扱う対象。</p></div>
   <div class="words">${words}</div>
   <section class="pane hpane">
    <div class="hhead"><div><small>General-purpose Harness</small><div class="pchips">${products}</div></div><span class="sw">⇄</span><div><small>Robot-specific Harness</small><div class="pchips"><span class="pchip own">Robot Agent Harness · 本研究</span>${related}</div></div></div>
    <div class="hlabel"><span>汎用での設計</span><span>共通の仕組み</span><span>ロボットでの設計</span></div>
    <div class="hmat">${rows}</div>
    <div class="uses"><div><small>General Use</small><span class="ics">${['code','cube','mail','doc'].map(icon).join('')}</span><span>コーディング・3D モデリング・メール・文章</span></div><div><small>Robot Use</small><span class="ics robot">${['robot','nav','eye','hand'].map(icon).join('')}</span><span>ナビゲーション・知覚・操作・タスク実行</span></div></div>
   </section>
   <section class="fit two">
    <div><h4><span>だから ②</span> Harness の要素をすべて備える</h4><p>モデル外部で Context・Memory・Tools・Skills・実行制御・検証を担う ── 産業界の「Agent = Model + Harness」の Harness そのもの。</p><div class="evid">${industry}</div></div>
    <div><h4><span>だから ③</span> 研究対象になりつつある</h4><p>2026 年、Harness をロボティクス・Physical AI の研究対象とする論文が現れた。独自の造語ではない。</p><div class="evid">${papers}<span class="echip ghost"${tip(`<small>二つの呼び方</small><div class="kvt head"><b></b><span>工学・産業界</span><span>学術・研究</span></div>${naming}<p>技術紹介では Robot Agent Harness、論文では LLM-based Adaptive Robot Agent Architecture を使い分ける。</p>`)}>論文での呼び方 ⓘ</span></div></div>
   </section>
  </article>`;
 }

 /* ---- 02-c LLM: Context → LLM → Output, left to right ---- */
 function llmDetail() {
  return `<article class="dt" style="--c:${C.purple}">
   <div class="dt-h"><small>LLM · FOUNDATION MODEL</small><h3>LLM ── 与えられた Context から、判断と呼び出しを生成する</h3><p>LLM はロボットを直接動かさない。見えるのは Harness が渡した Context だけで、出力はすべて Harness が検証して実行する。</p></div>
   <div class="pipe">
    <div class="ctxbox"><small>Context <em>すべて Harness が組み立てる</em></small><div class="ctxg">${CTX_ITEMS.map(([n, s]) => `<span><b>${n}</b><em>← ${s}</em></span>`).join('')}</div></div>
    <div class="arrowh"><span>API Request</span><i></i></div>
    <div class="nnbox"><b>Large Language Model</b>${network()}<small>モデル計算の概念図</small></div>
    <div class="arrowh"><span>API Response</span><i></i></div>
    <div class="outbox"><b>Output</b><span>Text</span><span>Structured Output</span><span class="tc">Tool Call</span></div>
    <div class="loopback"><span>Tool Call → Harness が検証して実行 → 結果は Tool Results として次の Context へ（完了まで繰り返す）</span></div>
   </div>
   <section class="fit"><h4><span>だから ④</span> 「Robot Agent Harness」は役割を正確に表す</h4><p>ロボットを新しく作るのではない。既存の Robot System と LLM の間で、能力をつなぎ管理する層である ── だから Robot の Agent の Harness と呼ぶ。</p></section>
  </article>`;
 }

 /* ---- 03-a Reasoning Capability ---- */
 function reasonDetail() {
  const causes = R.causes.map((c, i) => `<tr><td><em>${c.tag}</em>${c.c}</td>${i === 0 ? `<td class="same" rowspan="${R.causes.length}"><b>Spin → BackUp → Clear Costmap → 再試行</b><span>原因が違っても同じ手順</span></td>` : ''}<td class="s2">${c.s2}</td></tr>`).join('');
  const compare = R.tradCompare.map(([k, a, b]) => `<b>${k}</b><span>${a}</span><span class="s2">${b}</span>`).join('');
  const chain = arr => `<div class="chain">${arr.map(x => `<span>${x}</span>`).join('<i>→</i>')}</div>`;
  return `<article class="dt" style="--c:${C.mint}">
   <div class="dt-h"><small>01 · REASONING CAPABILITY · vs 従来の Robot System</small><h3>決められた Recovery から、状況に応じた対応へ</h3><p>同じ Navigation でも条件で成否が変わる。従来は開発者が能力そのものを拡張して対応し、Agent は既存の能力を状況に合わせて使う。</p></div>
   <div class="story">
    <section class="st"><h5><i>①</i>前提条件と問題</h5><p class="lead">同じ Navigation でも、条件で成否が変わる</p>
     <div class="duo-m"><div><small class="good">有利な条件</small>${media('favorable')}</div><div><small class="bad">不利な条件</small>${media('unfavorable')}</div></div>
     <p class="note">初期位置・向き・障害物が Navigation の成否に影響する。</p></section>
    <section class="st" style="--c:${C.orange}"><h5><i>②</i>従来の開発<em>Solution-Oriented</em></h5>
     <div class="routes"><figure><figcaption>A. 制御</figcaption>${routeSVG('A')}<small>MPPI 改善</small></figure><figure><figcaption>B. 経路計画</figcaption>${routeSVG('B')}<small>Planner 改善</small></figure><div class="claim">能力そのものを<br>拡張</div></div>
     <div class="phase"><small>開発段階</small><p><b>開発者</b>問題の理解・解決策の設計<br>能力開発・プログラム実装・例外処理</p></div>
     <div class="phase"><small>実行段階</small><p><b>ロボット</b>設計された処理を実行</p>${chain(R.tradFlow)}</div></section>
    <section class="st"><h5><i>③</i>AI Agent の導入<em>Capability-Oriented</em></h5>
     <div class="routes"><figure><figcaption>C. 戦略判断</figcaption>${routeSVG('C')}<small>Agent 導入</small></figure>${media('solved')}<div class="claim">既存能力を<br>有効活用</div></div>
     <div class="phase"><small>開発段階</small><p><b>開発者</b>能力の開発・知識の定義<br>能力の特性・制約・ツールを定義</p></div>
     <div class="phase"><small>実行段階</small><p><b>Robot Agent</b>状況理解・推論・戦略生成　<b>Robot</b>実行・検証・調整</p>${chain(R.harnessFlow)}</div></section>
   </div>
   <div class="dt-g g2b">
    <section class="pane"><h4>同じ Failure Code、異なる原因</h4><table class="ctab"><thead><tr><th>原因</th><th>従来の Recovery</th><th>System 2 の対応例</th></tr></thead><tbody>${causes}</tbody></table></section>
    <section class="pane"><h4>何が変わるか</h4><div class="cmp3"><b></b><em>従来</em><em class="s2">Harness 導入後</em>${compare}</div>
     <p class="take">Behavior Tree や TAMP でも多くの問題に対応できるが、条件と戦略は開発者が事前に設計する。問うのは、手順が定義されていない状況で既存の能力を組み合わせられるか。</p></section>
   </div>
  </article>`;
 }

 /* ---- 03-b Efficiency & Cost ---- */
 const EFF = [
  ['固定の前置部', 'リポジトリの規約と汎用ツールの説明', 'SOUL → AGENTS → BODY → ENVIRONMENT → Skill 簡介を固定順に。毎回同じ前置部で Prompt Cache が効きやすい'],
  ['ツール', 'shell・ファイル操作などの細かな呼び出し', '10 の集約入口。独立した読み取りは並列、動作は 1 応答 1 回まで'],
  ['観測', '必要ならファイル全文を読み直す', '画像・Depth・LiDAR は必要時だけ。画像は直近 2 バッチ、状態スナップショットは直近 8 件'],
  ['状態', '対話履歴の中に散らばる', '毎回の末尾に最新の Plan・検収条件・予算をまとめて置く'],
  ['実行', 'モデルが一手ずつ操作し、結果を待つ', 'delegate で 1〜12 ステップを System 1 に委託。正常に進む間はモデルを呼ばない'],
  ['記憶', '会話全体を引き継ぐ、または要約する', '新しい Attempt は Plan と要約から再開し、古い会話・画像を再送しない']
 ];
 const ARCH_ID = {tools:'tools', context:'context', lease:'control', verify:'goal', trigger:'control', skills:'skill', memory:'memory'};
 function effDetail() {
  const premises = R.generalVsRobot.map(([k, g, r]) => `<b>${k}</b><span>${g}</span><span class="s2">${r}</span>`).join('');
  const eff = EFF.map(([k, g, r]) => `<b>${k}</b><span>${g}</span><span class="s2">${r}</span>`).join('');
  const mech = R.mechanisms.map(m => `<button class="mchip" data-open-architecture="${ARCH_ID[m.node] || m.node}"${tip(`<small>Robot 固有の仕組み</small><b>${esc(m.n)}</b><div class="vs2"><div><em>汎用 Harness の前提</em>${esc(m.gap)}</div><div><em>本システム</em>${esc(m.ours)}</div></div><p>未解決：${esc(m.open)}</p><p class="go">クリックで System Architecture の該当モジュールへ</p>`)}>${esc(m.n)} →</button>`).join('');
  return `<article class="dt" style="--c:${C.gold}">
   <div class="dt-h"><small>02 · EFFICIENCY &amp; COST · vs General-purpose Harness</small><h3>何を渡し、いつモデルを呼ぶかを、ロボットに合わせて決める</h3><p>汎用 Harness をそのまま使うと、物理世界の前提に合わず、呼び出しも入力も無駄に増える。</p></div>
   <div class="dt-g g2c">
    <section class="pane"><h4>同じ仕組みでも、前提が違う <em>物理世界で変わる 8 つの前提</em></h4><div class="cmp3 eff"><b></b><em>汎用 Harness</em><em class="s2">Robot</em>${premises}</div>
     <p class="take">期待される効果は、API 呼び出し・入力トークン・待ち時間・費用の削減。いずれも未計測で、Evaluation で検証する。</p></section>
    <section class="pane"><h4>モデルを呼ぶタイミング <em>概念図 · 計測値ではない</em></h4>${callsSVG()}
     <h4>Context と実行の設計</h4><div class="cmp3 eff"><b></b><em>汎用 Harness</em><em class="s2">本システム</em>${eff}</div>
     <div class="budget"><span>1 Attempt の上限</span><b>300</b><small>API 要求</small><b>30</b><small>動作 · 委託ステップ</small><b>3600</b><small>秒</small></div></section>
   </div>
   <section class="fit mfit"><h4>Robot 固有の 7 つの仕組み <em>クリックで該当モジュールへ</em></h4>${mech}</section>
  </article>`;
 }
 function callsSVG() {
  const gen = [...Array(17)].map((_, i) => `<circle cx="${118 + i * 23}" cy="34" r="4.5" class="llm"/><line x1="${118 + i * 23}" y1="40" x2="${118 + i * 23}" y2="47" class="tick"/>`).join('');
  const dots = xs => xs.map(x => `<circle cx="${x}" cy="92" r="4.5" class="llm"/>`).join('');
  return `<svg class="calls" viewBox="0 0 520 132" role="img" aria-label="汎用 Harness は動作ごとにモデルを呼び、本システムは Trigger のときだけ呼ぶ概念図">
   <text x="0" y="31" class="lab">汎用 Harness</text><text x="0" y="45" class="sub">1 手ごとに判断</text>
   <line x1="108" y1="34" x2="512" y2="34" class="axis"/>${gen}
   <text x="0" y="89" class="lab">Robot Harness</text><text x="0" y="103" class="sub">必要なときだけ</text>
   <line x1="108" y1="92" x2="512" y2="92" class="axis"/>
   <rect x="170" y="104" width="118" height="9" rx="4.5" class="s1"/><rect x="332" y="104" width="104" height="9" rx="4.5" class="s1"/>
   <text x="229" y="127" class="s1t">System 1 が実行</text><text x="384" y="127" class="s1t">System 1 が実行</text>
   ${dots([118, 134, 150])}${dots([304, 318])}${dots([452, 468, 484])}
   <text x="134" y="77" class="ev">Trigger</text><text x="311" y="77" class="ev">checkpoint</text><text x="468" y="77" class="ev">検収・報告</text>
   <line x1="108" y1="20" x2="108" y2="118" class="play"/>
  </svg>`;
 }
 function network() {
  const L = 5, N = 4, w = 220, h = 92, xs = [...Array(L)].map((_, i) => 14 + i * (w - 28) / (L - 1)), ys = [...Array(N)].map((_, j) => 12 + j * (h - 24) / (N - 1));
  let lines = '', dots = '';
  for (let i = 0; i < L - 1; i++) for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) if ((a * 7 + b * 3 + i) % 3) lines += `<line x1="${xs[i]}" y1="${ys[a]}" x2="${xs[i + 1]}" y2="${ys[b]}" style="--d:${((a + b + i) % 5) * .35}s"/>`;
  xs.forEach((x, i) => ys.forEach((y, j) => { dots += `<circle cx="${x}" cy="${y}" r="5" style="--d:${(i * .3 + j * .12).toFixed(2)}s"/>`; }));
  return `<svg class="nn" viewBox="0 0 ${w} ${h}" aria-hidden="true">${lines}${dots}</svg>`;
 }

 const DETAIL = [null, [agentDetail, harnessDetail, llmDetail], [reasonDetail, effDetail]];
 function mount(root, choose) {
  root.innerHTML = '<div class="cx cx-bg"></div>';
  const cx = root.firstChild, sub = [0, 0, 0]; let cur = -1;
  const side = i => i === 1 ? sideName(sub[1]) : sideRobot(sub[2]);
  const paintMain = () => {
   const main = cx.querySelector('.bg-main');
   main.innerHTML = DETAIL[cur][sub[cur]](); main.scrollTop = 0;
   cx.querySelectorAll('[data-bg-sub]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.bgSub === sub[cur]));
   rise(main);
  };
  root.addEventListener('click', e => {
   const t = e.target.closest('[data-cx-tab]'); if (t) { choose(+t.dataset.cxTab); return; }
   const s = e.target.closest('[data-bg-sub]');
   if (s && cur > 0 && +s.dataset.bgSub !== sub[cur]) { sub[cur] = +s.dataset.bgSub; paintMain(); }
  });
  return {
   show(i) {
    if (i === cur) return;
    flip(cx, '.cx-tag', () => {
     cx.className = 'cx cx-bg' + (i === 0 ? ' is-overview' : '');
     cx.innerHTML = i === 0 ? overview() : `<div class="bgx"><aside class="bg-side"><div class="cx-kicker"><b>01</b> BACKGROUND &amp; MOTIVATION</div>${tags(i, false)}<div class="bg-sub rise">${side(i)}</div></aside><div class="bg-main paper"></div></div>`;
    });
    cur = i;
    if (i) paintMain(); else rise(cx);
   }
  };
 }
 return {mount, network};
})();
