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
  {d:'2026.09',n:'Robo-Harness K1: Harnessing Robot-Use Agents via Perception Augmentation',u:'https://arxiv.org/abs/2609.29389',r:'知覚をツール化し、深度・幾何・視覚アンカーで動作を接地',more:'領域の特定と計測を呼び出し、行動後に再計測する。身体に合った観測と Tool 設計の事例。'},
  {d:'2026.10',n:'RoboHarness',u:'https://arxiv.org/abs/2610.14018',r:'Coding Agent の Workspace 形式で Robot Agent Harness を構成'},
  {d:'2026.10',n:'Auriga Technical Report: A Task-Agnostic Agent Harness for Zero-Shot Embodied Manipulation',u:'https://arxiv.org/abs/2611.01112',r:'タスク理解・証拠・段階ごとの許容誤差で実行を検証',more:'計画と実行の Gap を扱い、動作中の乖離を検出して復旧する。完了条件と観測を結ぶ関連研究。'},
  {d:'2026.11',n:'Beyond the Model: Harness Software for Embodied Agents（Survey）',u:'https://www.preprints.org/manuscript/202611.1642',r:'計画・Skill 獲得・記憶・監視・自己進化の五側面で整理'},
  {d:'2026.11',n:'Tripwire: Robot Agents that Program Their Own Interrupts under Human Disturbance',u:'https://arxiv.org/abs/2611.27182',r:'軽量な監視プログラムで、実行中の変化に応じて中断',more:'Agent が割り込み条件を記述し、変化を検出すると動作を止めて再判断する。介入の時機と応答遅延が論点。'},
  {d:'2026.11',n:'X-Harness — Toward Agentic Robotics: A Large-Scale Study of Harness Design for Robot-Use Agents',u:'https://arxiv.org/abs/2611.34778',r:'動作の抽象度・Context・コード構造・呼出時機を比較',more:'8 ベンチマークの制御実験。構造化が有効な条件は、モデルと下位方策の能力によって変わる。'},
  {d:'2026.12',n:'SEER: State-Estimated Event-Triggered Replanning for Frozen Robot Foundation Models',u:'https://arxiv.org/abs/2612.09158',r:'状態の変化と予測のずれで、再計画の時機を決める',more:'目標条件の変化・動作のずれを Trigger とし、記憶と安全フィルタを組み合わせる。推論回数と実行品質を評価。'}
 ],
 naming:[
  ['名称','Robot Agent Harness','LLM-based Adaptive Robot Agent Architecture'],
  ['主な関心','どのように構築するか','どのような能力を実現できるか'],
  ['研究対象','実行基盤','知的システム全体'],
  ['技術的要素','Tools・Skills・Memory・Runtime','推論・判断・適応・能力の構成'],
  ['成果','実装・システム設計','仮説・手法・実験検証'],
  ['適用場面','技術紹介・産業連携','論文・学会・研究議論']
 ],
 /* Research candidates: questions to test, not claims of a new or solved method. */
 discussion:[
  {n:'能力と完了条件の一致',en:'Capability & Completion',q:'下位 Skill の成功は、元のタスクの達成を意味するか。目的を保ちながら、中間の手段を変更できるか。',eval:'誤った完了報告・過度な停止・未見設定への移転',refs:[['SayCan','https://arxiv.org/abs/2204.01691'],['Auriga','https://arxiv.org/abs/2611.01112'],['VIGIL','https://arxiv.org/abs/2605.08747']]},
  {n:'証拠の有効性',en:'Evidence Validity',q:'動作や環境変化の後も、過去の観測はその判断を支えられるか。必要な証拠だけを更新できるか。',eval:'古い証拠による誤判定・再観測の回数',refs:[['ContractBench · API の評価','https://arxiv.org/abs/2605.17281'],['ROBOTIS · 実装例','https://docs.robotis.com/technical-story/ai-worker-codex/']]},
  {n:'推論と介入の時機',en:'Reasoning & Intervention',q:'いつ LLM を呼び、何を Context に渡すか。通常実行を妨げず、異常には早く対応できるか。',eval:'成功率・応答遅延・Token・呼び出し回数',refs:[['X-Harness','https://arxiv.org/abs/2611.34778'],['Tripwire','https://arxiv.org/abs/2611.27182'],['SEER','https://arxiv.org/abs/2612.09158']]},
  {n:'記憶の更新と訂正',en:'Memory & Revision',q:'過去の経験を再利用しつつ、環境や身体設定の変化に合わせて誤った知識を訂正できるか。',eval:'記憶の更新・誤った再利用・長期の成功率',refs:[['MEMOBench','https://arxiv.org/abs/2609.07047']]},
  {n:'観測の十分さ',en:'Task-Sufficient Perception',q:'今の視野で判断してよいか。遮蔽や死角を見極め、追加の視点・移動・質問を選べるか。',eval:'確認漏れ・観測コスト・不確かさの報告',refs:[['Robo-Harness K1','https://arxiv.org/abs/2609.29389'],['Active Perception','https://arxiv.org/abs/2612.20083']]},
  {n:'効果の切り分けと一般化',en:'Evaluation & Generalization',q:'改善はモデル・情報量・Runtime のどこから生まれるか。タスクや設定を変えても効果が続くか。',eval:'共通条件での比較・要素別の検証・独立した正解判定',refs:[['X-Harness','https://arxiv.org/abs/2611.34778'],['VIGIL','https://arxiv.org/abs/2605.08747']]}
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

/* ---------- Background & Motivation: Overview · Why “Robot Harness”? · Why Robot-specific? ---------- */
const system2Background = (() => {
 const R = backgroundResearch, {esc, tip, rise, link} = S2UI;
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
  saycan: ref('SayCan 2022', 'Do As I Can, Not As I Say: Grounding Language in Robotic Affordances', 'LLM が提案する手順を、ロボットが実行できる Skill とその実行可能性に結び付けた。', 'https://arxiv.org/abs/2204.01691'),
  monologue: ref('Inner Monologue 2022', 'Inner Monologue: Embodied Reasoning through Planning with Language Models', '実行結果・環境の説明・Human の応答を戻し、閉ループで計画を修正する。', 'https://arxiv.org/abs/2207.05608'),
  rosa: ref('ROSA 2024–25', 'Enabling Novel Mission Operations and Interactions with ROSA: The Robot Operating System Agent', '自然言語と ROS / ROS 2 をツールで接続。モジュール化、パラメータ検証と制約の適用。2024 年公開、IEEE Aerospace 2025 採択。', 'https://arxiv.org/abs/2410.06472'),
  k1: ref('K1 2026', 'Robo-Harness K1: Harnessing Robot-Use Agents via Perception Augmentation', '深度・幾何・視覚アンカーをツール化し、観測・動作・再計測をつなぐ。preprint。', 'https://arxiv.org/abs/2609.29389'),
  xh: ref('X-Harness 2026', 'Toward Agentic Robotics: A Large-Scale Study of Harness Design for Robot-Use Agents', '動作抽象・Context・コード構造・モデル呼出時機を制御実験で比較する。preprint。', 'https://arxiv.org/abs/2611.34778'),
  hepa: ref('2026.06 · preprint', 'Harness Engineering for Physical AI', 'Robot Middleware を Harness Layer として位置づけ、安全性・制御権・実行管理を扱う。', 'https://arxiv.org/abs/2606.09416')
 };
 const refChip = (r, label) => `<span class="rchip"${tip(`<small>${esc(r.a)}</small><b>${esc(r.t)}</b><p>${esc(r.p)}</p>${link('原典を開く', r.u)}`)}>${esc(label || r.a)}</span>`;
 /* horizontal timeline shared by the Agent and Harness pages */
 const htl = items => `<ol class="htl">${items.map((t, k) => `<li class="${t.hl ? 'hl' : ''} rise" style="--k:${k}"><span class="y">${t.y}</span><i></i><b>${t.t}</b><span class="d">${t.d}</span>${t.refs.length ? `<span class="refs">${t.refs.map(r => refChip(REF[r])).join('')}</span>` : ''}</li>`).join('')}</ol>`;

 const TIMELINE = [
  {y:'1986–91', t:'Autonomous Robot', d:'知覚と行動のループで、物理環境を自律的に動く', refs:['brooks']},
  {y:'1995–96', t:'Intelligent Agent', d:'自律性・反応性・能動性で Agent を定義', refs:['wj','fg','aima']},
  {y:'2000s', t:'Multi-Agent · Autonomous Systems', d:'協調・計画・意思決定・強化学習', refs:['mas']},
  {y:'2022–23', t:'LLM-based Agent', d:'LLM が推論と行動を交互に行い、ツールを使う', refs:['react'], hl:true},
  {y:'2024–25', t:'Agentic Systems · Agent SDK', d:'Workflow と Agent の区別、構成の実用化', refs:['bea','oai'], hl:true},
  {y:'2025–26', t:'Agent Harness', d:'モデル外部の実行基盤の設計が重視される', refs:['ehla','hepa'], hl:true}
 ];
 const HTIMELINE = [
  {y:'電気工学', t:'Wiring Harness', d:'配線を束ね、部品どうしを確実につなぐ構成部品', refs:[]},
  {y:'ソフトウェア工学', t:'Test Harness', d:'対象を呼び出し、実行・観測・評価する外部の基盤', refs:[]},
  {y:'2022–23', t:'LLM Agent Loop', d:'推論・ツール呼び出し・観測を、モデルの外側で回す', refs:['react','saycan','monologue'], hl:true},
  {y:'2024–25', t:'Agent SDK · Coding Agent', d:'Tools・Skills・Context・権限を備えた実行環境（Codex・Claude Code）', refs:['bea','oai','rosa'], hl:true},
  {y:'2025', t:'Agent Harness', d:'Agent = Model + Harness。長時間タスクの状態と継続性を管理', refs:['ehla'], hl:true},
  {y:'2026', t:'Physical AI · Robot Harness', d:'ロボットの安全・制御権・実行管理を扱う Harness 研究', refs:['hepa','k1','xh'], hl:true}
 ];
 const COMPONENTS = [
  ['doc', 'Agent Skill / Knowledge', '必要な知識と手順を選び、判断のときに渡す', 'Instructions · Skills · 参照資料'],
  ['tool', 'Tool Use', 'モデルの呼び出しを検証して実行し、結果を返す', 'Tool Schema · 権限 · 実行環境'],
  ['layers', 'Context Management', '毎回の入力を選び、順序を決めて組み立てる', '選別 · 圧縮 · トークン予算'],
  ['db', 'Memory Management', '作業状態と経験を保存し、必要なときに取り出す', '履歴 · 長期記憶 · 検索'],
  ['loop', 'Runtime / Control', 'Agent Loop を回し、実行の境界を管理する', 'ループ · タイムアウト · 中断と再開'],
  ['shield', 'Verification / Guardrails', '結果を確かめ、許可された範囲に留める', '検収 · ガードレール · Human 承認']
 ];
 const CTX_ITEMS = [['Instructions','Workspace'],['Task','Trigger'],['Memory','Memory'],['Knowledge','Agent Skill'],['Tool Schema','Tool Use'],['Tool Results','Tool Use']];
 const ICON = {
  doc:'<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7"/>', tool:'<path d="M14.5 5.5a4 4 0 0 0-5.3 5.3L3.8 16.2a1.6 1.6 0 0 0 2.3 2.3l5.4-5.4a4 4 0 0 0 5.3-5.3l-2.4 2.4-2.2-.4-.4-2.2z"/>',
  layers:'<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>', db:'<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
  loop:'<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/>', shield:'<path d="M12 3 5 6v6c0 4.5 3 7.8 7 9 4-1.2 7-4.5 7-9V6z"/><path d="m9 12 2 2 4-4"/>'
 };
 const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;

 const TABS = [
  {n:'全体像', s:'Overview', a:'ロボットの知能（LLM）と身体（既存の Robot System）をつなぐ実行基盤を作り、未知の状況でもタスクをやり遂げられるかを問う。'},
  {n:'なぜ”Agent”？なぜ ”Harness”？', s:'Why “Robot Harness”?', a:'Agent = Harness + LLM。本システムは LLM の外側で知識・状態・ツール・実行を管理する Harness そのもの。'},
  {n:'ロボット専用harnessが必要？', s:'Why Robot-specific?', a:'vs 従来の Robot System：推論で既存能力の使い方を変える。vs General-purpose Harness：ロボットに合わせた設計で、汎用 Agent の知能を発揮させる。'}
 ];
 const tags = (i, big) => `<nav class="cx-tags${big ? ' big' : ''}" role="tablist" aria-label="Background &amp; Motivation">${TABS.map((t, k) =>
  `<button class="cx-tag" role="tab" data-key="bg${k}" data-cx-tab="${k}" aria-selected="${i === k}"><i>0${k + 1}</i><span><b>${t.n}</b><small>${t.s}</small>${big && k ? `<em>${t.a}</em>` : ''}</span>${big && k ? '<u>↗</u>' : ''}</button>`).join('')}</nav>`;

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

 /* ---- left-column sub navigation for “Why Robot Harness?” ---- */
 const EQ = [
  {k:'agent', c:C.blue, s:'ROBOT AGENT', n:'Agent', d:'環境を認識し、判断し、行動する主体', ok:'System 2 を持つロボットは Agent の定義を満たす'},
  {k:'harness', c:C.mint, s:'本研究の対象 · モデルの外側', n:'Harness', d:'知識・状態・ツール・実行を管理する仕組み', ok:'本システムは Harness の要素をすべて備える'},
  {k:'llm', c:C.purple, s:'FOUNDATION MODEL', n:'LLM', d:'Context から判断と呼び出しを生成する', ok:'LLM は Context を受け取り、判断するだけ'}
 ];
 const eqb = (e, j, on) => `<button class="eqb" data-bg-sub="${j}" aria-pressed="${on}" style="--c:${e.c}"><small>${e.s}</small><b>${e.n}</b><span>${e.d}</span><em>✓ ${e.ok}</em></button>`;
 function sideName(sel) {
  return `<p class="bg-q">Agent ＝ Harness ＋ LLM<span>ブロックを選ぶと右に詳細 · → で次へ</span></p>
   <div class="eqv">${eqb(EQ[0], 0, sel === 0)}<div class="eqop">＝</div>
    <div class="eqgroup"><span class="eqlab">System 2</span>${eqb(EQ[1], 1, sel === 1)}<div class="eqop">＋</div>${eqb(EQ[2], 2, sel === 2)}</div></div>`;
 }
 const zone = (n, q, body, cls = '') => `<section class="bz ${cls}"><h4><i>${n}</i>${q}</h4>${body}</section>`;

 /* ---- Agent: history (top) · definitions by field (middle) · is System 2 an Agent? (bottom) ---- */
 function agentDetail() {
  const fields = R.agentFields.map(([f, d, e]) => `<div class="fcard rise${f === 'ロボティクス' || f === 'AI 産業界' ? ' hl' : ''}"><small>${f}</small><b>${d}</b><em>${e}</em></div>`).join('');
  const fit = [
   ['認識', 'observe_environment・robot_status で画像・Depth・LiDAR・状態を取得'],
   ['判断', 'LLM が Context から状況と原因を推論し、次の手を決める'],
   ['行動', 'robot_action で System 1 の移動・知覚・操作を呼び出し、委託する'],
   ['自律性', 'Trigger で自ら介入し、人の逐次指示なしにタスクを進める'],
   ['目的指向', 'Goal と検収条件を持ち、物理的な証拠で完了を確かめる'],
   ['構成', 'Model ＋ Harness ── AI 産業界の Agent の定義と同じ形']
  ].map(([k, v]) => `<div><i>✓</i><b>${k}</b><span>${v}</span></div>`).join('');
  return `<article class="dt dt-agent" style="--c:${C.blue}">
   <div class="dt-h"><small>AGENT · Agent とは何か</small><h3>Agent ── 環境を認識し、判断し、行動する主体</h3><p>Agent は LLM より古い概念。ロボティクスでは、LLM のない自律移動ロボットもすでに Agent である。</p></div>
   ${zone('①', 'Agent の発展 <em>文献にカーソルで要点とリンク</em>', htl(TIMELINE))}
   ${zone('②', '分野ごとの Agent の理解', `<div class="fcards">${fields}</div>`)}
   ${zone('③', 'System 2 を持つロボットは、Agent と呼べるか？', `<div class="avs"><div class="vq"><span class="yes">YES</span><p>ロボティクスの定義（認識・判断・行動）と、AI 産業界の定義（Model ＋ Harness）の両方を満たす。</p></div><div class="fitg">${fit}</div></div>
    <p class="take">正確には System 0・1・2 を含むロボット全体が Agent であり、System 2（LLM ＋ Harness）はその中で理解・推論・高次の判断を担う。LLM はロボットを初めて Agent にするのではなく、既存の Robot Agent に推論と適応の能力を加える。</p>`, 'fit-zone')}
  </article>`;
 }

 /* ---- Harness: history (top) · components (bottom-left) · representative research (bottom-right) ---- */
 function harnessDetail() {
  const comps = COMPONENTS.map(([k, n, d, e]) => `<div class="hcomp rise"><span class="ic">${icon(k)}</span><div><b>${n}</b><span>${d}</span><em>${e}</em></div></div>`).join('');
  const IURL = ['https://www.anthropic.com/research/effective-harnesses-for-long-running-agents', 'https://openai.github.io/openai-agents-python/running_agents/', 'https://developers.openai.com/tracks/building-agents', 'https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/'];
  const chip = (cls, label, u, tipHTML) => `<a class="echip ${cls}" href="${u}" target="_blank" rel="noopener noreferrer"${tip(tipHTML)}>${esc(label)}</a>`;
  const industry = R.industryRefs.map(([org, t, rel], i) => chip('', `${org} · ${t.replace(/（.*?）/, '')}`, IURL[i], `<small>${esc(org)}</small><b>${esc(t)}</b><p>本研究との関連：${esc(rel)}</p>${link('資料を開く', IURL[i])}`)).join('');
  const papers = R.roboticsPapers.map(p => `<li><span class="ra">${esc(p.d)}</span><a href="${p.u}" target="_blank" rel="noopener noreferrer"${tip(`<small>${esc(p.d)} · preprint を含む</small><b>${esc(p.n)}</b><p>${esc(p.r)}</p>${p.more ? `<p>${esc(p.more)}</p>` : ''}${link('論文を開く', p.u)}`)}>${esc(p.n.split(/[:—（]/)[0].trim())}</a><span class="rc">${esc(p.r)}</span></li>`).join('');
  const projects = R.projects.map(p => chip('robot', p.n, p.u, `<small>関連プロジェクト · ${esc(p.k)}</small><b>${esc(p.n)}</b><p>${esc(p.t)}</p>${link('GitHub', p.u)}`)).join('');
  const naming = `<div class="kvt">${R.naming.slice(1).map(([k, a, b]) => `<b>${k}</b><span>${a}</span><span>${b}</span>`).join('')}</div>`;
  return `<article class="dt dt-harness" style="--c:${C.mint}">
   <div class="dt-h"><small>HARNESS · 本研究の対象</small><h3>Harness ── モデルの外側で、知識・状態・ツール・実行を管理する仕組み</h3><p>Agent ＝ Model ＋ Harness。Codex や Claude Code も同じ構成をとる。本システムはこの Harness をロボットのために作る。</p></div>
   ${zone('①', 'Harness の発展 <em>「束ねてつなぐ」から「モデルの能力を引き出す実行基盤」へ</em>', `${htl(HTIMELINE)}<p class="hline-note">LLM とロボットの能力・実行フィードバックを結ぶ研究は 2022 年から続く。近年の Harness 研究は、その接続・状態管理・検証の設計を扱う。</p>`)}
   <div class="hsplit">
    ${zone('②', 'Harness の主な構成要素', `<div class="hcomps">${comps}</div><p class="take">本システムはこれらをすべて備え、LLM の外側で Context・Memory・Tools・Skills・実行制御・検証を担う。</p>`)}
    ${zone('③', '代表的な研究・事例 <em>カーソルで要点</em>', `<div class="rlist"><h5>産業界の資料</h5><div class="evid">${industry}</div><h5>ロボティクスの研究 · 2026</h5><ul>${papers}</ul><h5>オープンソースの実装</h5><div class="evid">${projects}</div></div>
     <p class="rfoot">Robot Harness は独自の造語ではなく、研究対象になりつつある。 <span class="echip ghost"${tip(`<small>二つの呼び方</small><div class="kvt head"><b></b><span>工学・産業界</span><span>学術・研究</span></div>${naming}<p>技術紹介では Robot Agent Harness、論文では LLM-based Adaptive Robot Agent Architecture を使い分ける。</p>`)}>論文での呼び方 ⓘ</span></p>`)}
   </div>
   <div class="hdiscussion-entry"><button type="button" class="echip robot" data-h-discussion aria-haspopup="dialog" aria-controls="harnessDiscussion">Discussion ↗</button><span>今後の研究課題を開く</span></div>
  </article>`;
 }
 function discussionContent() {
  return `<div class="hdiscussion-head"><div><small>DISCUSSION · ROBOT HARNESS</small><h2 id="hdiscussionTitle">今後の研究課題</h2><p id="hdiscussionIntro">既存研究を踏まえ、今後検証したい問いと評価の観点。</p></div><button type="button" data-h-discussion-close autofocus aria-label="閉じる">×</button></div>
   <div class="hdiscussion-body"><div class="hdiscussion-grid">${R.discussion.map((d, i) => `<section class="hdiscussion-card"><small>${String(i + 1).padStart(2, '0')} · ${esc(d.en)}</small><h3>${esc(d.n)}</h3><p>${esc(d.q)}</p><div class="hdiscussion-eval"><b>評価の観点</b><span>${esc(d.eval)}</span></div><div class="hdiscussion-refs">${d.refs.map(([n, u]) => `<a class="echip robot" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(n)} ↗</a>`).join('')}</div></section>`).join('')}</div>
   <p class="hdiscussion-note">研究候補であり、新規性や効果は今後の検証対象。情報は 2026-12-18 時点、preprint を含む。一般の API Agent を扱う研究は、その範囲を併記した。</p></div>`;
 }

 /* ---- LLM: Context → LLM → Output, drawn large ---- */
 function llmDetail() {
  return `<article class="dt dt-llm" style="--c:${C.purple}">
   <div class="dt-h"><small>LLM · FOUNDATION MODEL</small><h3>LLM ── 与えられた Context から、判断と呼び出しを生成する</h3><p>LLM はロボットを直接動かさない。見えるのは Harness が渡した Context だけで、出力はすべて Harness が検証して実行する。</p></div>
   <div class="pipe big">
    <div class="ctxbox"><small>Context <em>すべて Harness が組み立てる</em></small><div class="ctxg">${CTX_ITEMS.map(([n, s]) => `<span><b>${n}</b><em>← ${s}</em></span>`).join('')}</div></div>
    <div class="arrowh"><span>API Request</span><i></i></div>
    <div class="nnbox"><b>Large Language Model</b>${network(7, 6)}<small>モデル計算の概念図</small></div>
    <div class="arrowh"><span>API Response</span><i></i></div>
    <div class="outbox"><b>Output</b><span>Text</span><span>Structured Output</span><span class="tc">Tool Call</span></div>
    <div class="loopback"><span>Tool Call → Harness が検証して実行 → 結果は Tool Results として次の Context へ（完了まで繰り返す）</span></div>
   </div>
   <section class="fit"><h4><span>だから</span> 「Robot Agent Harness」は役割を正確に表す</h4><p>ロボットを新しく作るのではない。既存の Robot System と LLM の間で、能力をつなぎ管理する層である ── だから Robot の Agent の Harness と呼ぶ。</p></section>
  </article>`;
 }
 function network(L = 5, N = 4) {
  const w = 44 + (L - 1) * 48, h = 24 + (N - 1) * 26, xs = [...Array(L)].map((_, i) => 14 + i * (w - 28) / (L - 1)), ys = [...Array(N)].map((_, j) => 12 + j * (h - 24) / (N - 1));
  let lines = '', dots = '';
  for (let i = 0; i < L - 1; i++) for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) if ((a * 7 + b * 3 + i) % 3) lines += `<line x1="${xs[i]}" y1="${ys[a]}" x2="${xs[i + 1]}" y2="${ys[b]}" style="--d:${((a + b + i) % 5) * .35}s"/>`;
  xs.forEach((x, i) => ys.forEach((y, j) => { dots += `<circle cx="${x}" cy="${y}" r="5" style="--d:${(i * .3 + j * .12).toFixed(2)}s"/>`; }));
  return `<svg class="nn" viewBox="0 0 ${w} ${h}" aria-hidden="true">${lines}${dots}</svg>`;
 }

 const DETAIL = [agentDetail, harnessDetail, llmDetail];
 function mount(root, choose) {
  root.innerHTML = '<div class="cx cx-bg"></div>';
  const cx = root.firstChild, sub = [0, 0, 0]; let cur = -1, discussion = null;
  const openDiscussion = () => {
   if (!discussion) {
    discussion = document.createElement('dialog');
    discussion.id = 'harnessDiscussion'; discussion.className = 'hdiscussion paper';
    discussion.style.setProperty('--c', C.mint);
    discussion.setAttribute('aria-labelledby', 'hdiscussionTitle');
    discussion.setAttribute('aria-describedby', 'hdiscussionIntro');
    discussion.innerHTML = discussionContent();
    discussion.addEventListener('click', e => {
     if (e.target.closest('[data-h-discussion-close]')) discussion.close();
     else if (e.target === discussion) {
      const r = discussion.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) discussion.close();
     }
    });
    discussion.addEventListener('close', () => { if (!discussion.open) document.documentElement.classList.remove('hdiscussion-open'); });
    document.body.appendChild(discussion);
   }
   document.documentElement.classList.add('hdiscussion-open');
   discussion.showModal();
   discussion.querySelector('.hdiscussion-body').scrollTop = 0;
  };
  const side = i => i === 1 ? sideName(sub[1]) : system2Story.side(sub[2]);
  const paintSide = () => {
   if (cur === 1) cx.querySelectorAll('[data-bg-sub]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.bgSub === sub[1]));
   else if (cur === 2) { const sb = cx.querySelector('.bg-sub'); sb.innerHTML = system2Story.side(sub[2]); system2Story.links(sb); }
  };
  const paintMain = (opts = {}) => {
   const main = cx.querySelector('.bg-main');
   cx.querySelector('.bgx').classList.toggle('is-story', cur === 2);
   if (cur === 2) system2Story.render(main, sub[2], opts);
   else { main.innerHTML = DETAIL[sub[1]](); main.scrollTop = 0; rise(main); }
   paintSide();
  };
  const advance = k => {
   const r = system2Story.step(k); if (!r) return false;
   if (r !== 'build') { sub[2] = r.page; paintMain({atEnd: r.atEnd}); }
   return true;
  };
  root.addEventListener('click', e => {
   if (e.target.closest('[data-h-discussion]')) { openDiscussion(); return; }
   const t = e.target.closest('[data-cx-tab]'); if (t) { choose(+t.dataset.cxTab); return; }
   const s = e.target.closest('[data-bg-sub]');
   if (s && cur === 1) { if (+s.dataset.bgSub !== sub[1]) { sub[1] = +s.dataset.bgSub; paintMain(); } return; }
   const st = e.target.closest('[data-story]');
   if (st && cur === 2) { if (+st.dataset.story !== sub[2]) { sub[2] = +st.dataset.story; paintMain(); } return; }
   if (e.target.closest('[data-st-next]')) { advance(1); return; }
   if (e.target.closest('[data-st-prev]')) { advance(-1); return; }
   // slide-like: a click on the page (not on a control) shows the next step of the same page; pages change with ← → or the blocks
   if (cur === 2 && e.target.closest('.bg-main') && !e.target.closest('button,a,[data-tip],[data-case],input,select,video,.cx-tip')) system2Story.step(1);
  });
  addEventListener('keydown', e => {
   if (discussion?.open) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') e.stopImmediatePropagation(); return; }
   if ((e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') || e.target.closest?.('input,textarea,select') || e.metaKey || e.ctrlKey || e.altKey) return;
   const r = root.getBoundingClientRect(); if (!(r.top < innerHeight * .5 && r.bottom > innerHeight * .5)) return;
   const k = e.key === 'ArrowRight' ? 1 : -1; let handled = false;
   if (cur === 2) handled = advance(k);
   else if (cur === 1) { const j = sub[1] + k; if (j >= 0 && j <= 2) { sub[1] = j; paintMain(); handled = true; } }
   if (handled) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  return {
   show(i) {
    if (i === cur) return;
    S2UI.flip(cx, '.cx-tag', () => {
     cx.className = 'cx cx-bg' + (i === 0 ? ' is-overview' : '');
     cx.innerHTML = i === 0 ? overview() : `<div class="bgx"><aside class="bg-side"><div class="cx-kicker"><b>01</b> BACKGROUND &amp; MOTIVATION</div>${tags(i, false)}<div class="bg-sub rise">${side(i)}</div></aside><div class="bg-main paper"></div></div>`;
    });
    cur = i;
    if (i) paintMain(); else rise(cx);
    if (i === 2) requestAnimationFrame(() => system2Story.links(cx.querySelector('.bg-sub')));
   }
  };
 }
 return {mount, network};
})();
