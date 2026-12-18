/* System Architecture chapter: System Configuration (diagram + module detail) and Execution Example.
   Content follows referece/02-system-architecture (2026-12-15). The execution example is the idealised
   room survey from ideal-room-survey.md, not a recorded run. */
const system2Architecture = (() => {
 const {esc, tip, rise} = S2UI;
 const G = {llm:C.purple, human:C.pink, work:C.blue, run:C.gold, tools:C.sky, ctrl:C.orange, robot:C.mint};
 const KIND = {ctx:['Context の材料', C.gold], call:['呼び出し', C.sky], obs:['結果・観測', C.mint], act:['動作・制御', C.orange], human:['Human', C.pink]};

 /* ---------- modules: diagram position (1200 × 640 stage) + What / Why / How ---------- */
 const M = [
  {id:'llm', g:'llm', short:'LLM', name:'LLM · Foundation Model', sub:'OpenAI Agents SDK · 単一 Agent を Runner が呼ぶ', box:[430,12,450,64],
   what:'Harness が組み立てた Context を読み、状況の理解・計画・次の呼び出しを生成する推論の主体。',
   why:'事前に設計した手順では、未知の状況や原因の違いに対応できない。状況に応じて既存の能力を選び、組み合わせる判断を担う。',
   how:['1 回の API 要求に、テキスト・構造化出力・Tool Call で応える','ロボットを直接は動かさない。Tool Call は Harness が検証してから実行','状態を持たない。連続性は Memory と Plan を Context に戻して保つ','公開するのは結論・根拠・予定だけ。隠れた推論は記録しない']},
  {id:'human', g:'human', short:'Human', name:'Human / Dashboard', sub:'指示 · 承認 · 回答 · 停止', box:[20,12,300,64],
   what:'タスクを与え、質問に答え、必要なら止める人と、System 2 の状態を見る画面。',
   why:'物理世界の判断には意図の確認と許可が要る。推薦や沈黙は許可ではないので、人との経路を明示的に持つ。',
   how:['Dashboard は System 2 の介入・System 1 の作業・Plan / Goal / 進捗・ツール結果の要約を分けて表示','ask_human は回答まで表示し続ける。選択肢・重要データ・画像や地図上の選点に対応','Disable は新しい自動分析を止めるだけ。タスクを止めるのは Stop','New Run / New Execution で記憶の範囲を手動で切り替える']},
  {id:'tools', g:'tools', short:'Tool Use', name:'Tool Use', sub:'10 の集約入口 · 名称・説明・引数 schema', box:[175,142,240,236],
   what:'モデルが情報を取り、能力を呼び出すための唯一の入口。モデルに見えるのは名称・説明・引数 schema だけで、Python の実装は送らない。',
   why:'LLM を ROS に直接つなぐと選択肢が多すぎ、権限や引数を確かめられない。入口を絞り、実行前にコードで検証する。',
   how:['同じ応答の独立した読み取りは並列に実行。動作は直列で、1 応答に動作の入口は 1 回まで','結果は次のモデル要求に入る。完了した要求には戻らない','動作の結果に事後の観測を含められ、Status の繰り返し照会を減らす','カメラを能動的に動かす観測には、静止と制御権が必要']},
  {id:'context', g:'run', short:'Context', name:'Context Manager', sub:'毎回の API 要求を組み立てる', box:[480,142,240,158],
   what:'毎回のモデル要求に入れる情報を選び、決まった順序で組み立てる仕組み。',
   why:'物理環境の情報は量が多く、すぐ古くなり、画像はトークンを大きく使う。古い証拠で判断させず、必要なものだけを確実に渡す。',
   how:['固定の指示とツール定義 → 最初のタスク入力 → 本 Attempt の履歴 → 末尾の最新状態、の順','履歴の選別はコードが確定的に行い、要約のためにモデルを呼ばない','Robot Status と実時間の画像は毎回自動では入れない','選別は API 入力だけに作用し、ディスクの記録は消さない']},
  {id:'memory', g:'run', short:'Memory', name:'Memory & Plan', sub:'Run · Execution · Attempt', box:[480,330,112,50],
   what:'何度もの介入をまたいで、タスクの理解・Plan・証拠をつなぐ記憶。',
   why:'一度の Trigger で終わらないタスクでは前回の判断と作業結果が要る。ただし古い会話を全部再生すると重く、古い結論を新しい観測と取り違える。',
   how:['Plan は Agent が自由な構造で書く Markdown。revision で上書きを防ぎ、PLAN.md に可読コピー','Attempt をまたぐ連続性は Plan・要約・証拠の目録で保ち、全会話は再生しない','長期知識は明示的に search / save。未審査の経験は Skill に自動で書き込まない','活動中の分析・回答待ち・委託作業の実行中は Run / Execution を切り替えない']},
  {id:'goal', g:'run', short:'Goal', name:'Goal & Verification', sub:'検収契約 · finish', box:[608,330,112,50],
   what:'元のタスクが何を求め、どの証拠があれば完了と言えるかを定義し、結果を確かめる仕組み。',
   why:'モデルが「完了」と言っても完了ではない。子動作の完了や代替地点への到着を、元のタスクの完了と取り違えないようにする。',
   how:['task_control(define) で契約を作る。条件を変えるには revise で新旧を示し、Human の明示的な承認が必要','finish は同じタスク・新しい状態・静止を確かめ、条件ごとの結論と登録済み証拠を照合','verified かつ拒否項目なしのときだけ DONE。新しい動作は以前の検証を無効にする','観察の検収は、視覚の計数の正しさや視野の漏れまでは自動で証明できない']},
  {id:'instructions', g:'work', short:'Instructions', name:'Instructions', sub:'SOUL · AGENTS · BODY · ENVIRONMENT', box:[775,150,250,52],
   what:'毎回のモデル要求の先頭に、固定の順序で置く 4 つの文書。身元・職責と原則・身体・環境の前提を伝える。',
   why:'モデルは自分の身体も、環境も、任された役割も知らない。毎回同じ前提を同じ順序で渡して判断を安定させ、Prompt Cache も効きやすくする。',
   how:['instructions.py が起動時に読み込む。変更は次の起動から反映','順序は SOUL → AGENTS → BODY → ENVIRONMENT → Skill の名称・簡介','共通の原則は文書に、Trigger ごとの違いは Python が生成する','README・研究メモ・Python ソース・.env はモデルに送らない']},
  {id:'skill', g:'work', short:'Skill', name:'Agent Skill', sub:'Smart-RoBoskill · 段階的に読み込む', box:[775,210,250,52],
   what:'身体能力の使い方・適用の前提・限界を、必要なときに段階的に渡す知識。',
   why:'すべての知識を毎回渡すと Context が膨らむ。名称と簡介だけを常に見せ、必要な部分だけを読み込む。',
   how:['名称と簡介は毎回の指示に含まれる','本文は knowledge(load_skill) の結果として入る。参照ファイルは自動では展開しない','references/ は knowledge(read) で明示的に、ファイル単位で読む','身体を動かす前に Smart-RoBoskill の読み込みが必要。知識を読んでも動作の権限は得られない']},
  {id:'maps', g:'work', short:'Maps', name:'Maps & References', sub:'maps/<map-id>.md · body-details.md', box:[775,270,250,44],
   what:'場所ごとの人手の背景説明と、身体の詳細資料。',
   why:'地図データだけでは区域の意味（棚の並び・通路の使い方）が分からない。ただし背景は観測の代わりにはならない。',
   how:['robot_status(environment) で、意味地図の ID が一致したときだけ先頭 3000 文字を返す','一致しなければ何も加えない','references/body-details.md は knowledge(read) で明示的に読む','背景を、実時間の障害物情報や許可として扱わない']},
  {id:'control', g:'ctrl', short:'Trigger & Control', name:'Trigger & Control', sub:'System 1 との境界 · 介入 · 制御権 · 委託 · 予算', box:[175,412,850,58],
   what:'いつ System 2 を起こし、いつ制御を取り、いつ System 1 に返すかを決める確定的な仕組み。',
   why:'LLM を常に動かすのは遅く高価で、二重の指令は危険。必要なときだけ介入し、分析と制御の取得を分け、引き渡し後はモデルなしで進める。',
   how:['分析の開始は読み取りのみ。調整が要るときは take_control で元の作業を保存・停止し、リースを取る','delegate は 1〜12 ステップを System 1 に渡し、受理後にリースを解放して Attempt を終える','continue_execution は分析を終えて作業を続ける。defer は終えて再確認を予約する','Human Stop は最優先で自動再開しない。内部での制御取得による中断は別に記録する']},
  {id:'robotsw', g:'robot', short:'System 1', name:'Robot Software System', sub:'System 1 · ROS 2 · Robot Skill · Mission · Nav2 · 知覚 · 標準の復旧', box:[175,530,560,92],
   what:'既存のロボット能力を実行する仕組み。移動・観察などの Robot Skill、実行前提の確認、停止保護、自己位置推定、標準の復旧を担う。',
   why:'System 2 が止まっていてもロボットは安全に動き続ける必要がある。確立した制御はそのまま使い、LLM はその上から使い方を決める。',
   how:['Classic が解析できない指示は System 2 に渡す','委託された作業は、モデルの確認なしに順番に実行する','失敗・低進展・完了（analyze_after）で System 2 を再び起こす','実行の前提と安全の制限は下位が判断し、LLM の判断では上書きできない']},
  {id:'hardware', g:'robot', short:'Hardware', name:'Robot Hardware', sub:'車輪 · SO101 Arm · 昇降 · LiDAR · カメラ', box:[815,530,210,92],
   what:'実際の身体。移動台車、SO101 アーム、昇降機構、LiDAR、前方 Depth カメラ、手首カメラ。',
   why:'Harness が扱う能力・制約・観測は、すべてこの身体から来る。BODY.md が言葉で、System 1 が制御で、この身体を表す。',
   how:['前方は左・中央・右の三方向から観察できる','手首カメラで足元や横を見る','現在はシミュレーション環境で運用。GPU 負荷のため画像の頻度・解像度を下げている']}
 ];
 const byId = Object.fromEntries(M.map(m => [m.id, m]));
 /* edges: [from, to, label, kind, path, label x, label y, anchor] */
 const E = [
  ['context','llm','API 要求','ctx','M600,142 L600,78',606,112,'start'],
  ['llm','tools','Tool Call','call','M456,78 C456,116 372,104 372,142',380,102,'start'],
  ['tools','context','ツール結果','obs','M415,226 L478,226',447,218,'middle'],
  ['instructions','context','固定指示','ctx','M775,226 L722,226',748,218,'middle'],
  ['memory','context','Plan · 記憶','ctx','M536,330 L536,302',530,320,'end'],
  ['goal','context','検収条件','ctx','M664,330 L664,302',670,320,'start'],
  ['control','context','Trigger 入力','ctx','M600,412 L600,302',606,400,'start'],
  ['tools','control','動作の要求','call','M262,378 L262,410',256,398,'end'],
  ['control','tools','結果 · 観測','obs','M336,410 L336,380',342,398,'start'],
  ['control','robotsw','リース · 委託 · 読み取り','act','M300,470 L300,528',294,503,'end'],
  ['robotsw','control','結果 · 失敗 · checkpoint','obs','M420,528 L420,472',426,503,'start'],
  ['human','control','指示 · 手動 Trigger · Stop','human','M96,78 L96,441 L173,441',84,262,'rot'],
  ['tools','human','ask · warn · 報告','human','M250,142 L250,78',256,92,'start'],
  ['robotsw','hardware','制御 · センサー','act','M737,580 L813,580',775,571,'middle']
 ];
 const TOOLS = [
  ['robot_status','robot','状態 · health · 地図 · 環境','summary / health / arm / navigation / environment を必要な範囲だけ。health は Health Summary・自己位置推定・PB の状況を含む'],
  ['observe_environment','robot','RGB · Depth · LiDAR · costmap','視点を選んで画像・領域 Depth・LiDAR・costmap をまとめて取得。前方の左・中央・右、手首カメラ'],
  ['robot_action','robot','制御取得 · 委託 · 移動 · 姿勢','制御取得・委託・再開、移動・waypoint・相対移動・旋回、カメラと Arm の姿勢。即時の連続動作は最大 3 ステップ'],
  ['terminal','robot','許可された読み取り','robot targets・robot path などホワイトリストの読み取りだけ。任意の shell ではない'],
  ['emergency_stop','robot','ソフトウェア停止','シミュレーションのソフトウェア停止。Skill の読み込みを要求しない'],
  ['knowledge','work','Skill 本文 · 参照','Skill 本文や指定した参照ファイルを読む。読んでも動作の権限は得られない'],
  ['memory','run','Plan · 履歴 · 長期知識','Plan の更新、Run / Execution の検索、作業結果と過去の画像の読み取り、長期知識の検索と保存'],
  ['task_control','ctrl','検収 · 継続 · 予約','define / revise / finish の検収、continue_execution / defer で介入を終える、PB 許可への回答'],
  ['ask_human','human','質問 · 選点','回答まで表示。選択肢・重要データ・画像 / 地図での選点。沈黙は許可ではない'],
  ['warn_human','human','新しい発見を通知','現在のタスクに関する新しい発見や不確かさ。重複する通知は抑える']
 ];

 /* ---------- module examples ---------- */
 const table = (head, rows, cls = '') => `<table class="xt ${cls}"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
 const pill = (t, c) => `<span class="xp" style="--c:${c}">${t}</span>`;
 const EX = {
  llm:() => `<div class="xflow"><div class="xb" style="--c:${C.gold}"><b>Context</b><span>Harness が組み立てた入力</span><span class="ctxl">${['指示 · Skill','ツール定義','タスク · 履歴','最新の状態'].map(x => `<em>${x}</em>`).join('')}</span></div><i>→</i><div class="xb nnx" style="--c:${C.purple}"><b>Large Language Model</b>${system2Background.network()}<span>モデル計算の概念図 · 1 回の API 要求</span></div><i>→</i><div class="xb" style="--c:${C.sky}"><b>Output</b><span>API Response</span><span class="ctxl"><em>Text</em><em>構造化出力</em><em>Tool Call → Harness が検証して実行</em></span></div></div>
   <h5>数え方の単位を区別する</h5>
   <div class="nest2"><div style="--c:${C.orange}"><b>Trigger 1 回 = Attempt 1 つ</b><div style="--c:${C.purple}"><b>Attempt の中に API 要求が複数</b><div style="--c:${C.sky}"><b>1 回の応答に Tool Call が複数（読み取りは並列）</b><div style="--c:${C.mint}"><b>1 回の delegate が複数の Robot 動作に</b></div></div></div></div></div>
   <p class="xnote">図の段階の番号を API の回数として読まない。全体の要求回数は、画像の数・分割の上限・異常によって変わる。</p>`,
  human:() => `<div class="humrow">${ico('human', 'hum')}<div>${[['指示','タスクの原文・手動 Trigger',C.blue],['回答 · 承認','ask_human への回答・選点・検収条件の変更の承認',C.pink],['停止','Stop は最優先。自動では再開しない',C.red]].map(([a, b, c]) => `<span style="--c:${c}"><b>${a}</b>${b}</span>`).join('')}</div></div>
   <div class="dash"><div><small>System 2 · 今回の介入</small><b style="color:${C.purple}">ANALYZING</b><span>Attempt B · API #4</span></div><div><small>System 1 · 作業</small><b style="color:${C.mint}">移動中 3 / 6</b><span>区域 C → 撮影</span></div><div><small>Plan · Goal · 進捗</small><b>rev 2</b><span>カバー範囲 4 / 7 区域</span></div><div><small>ツール結果の要約</small><b>read_observation</b><span>画像 4 枚 · evidence 登録</span></div></div>
   <h5>状態の意味</h5><div class="xpills">${pill('DELEGATED — 引き渡した。完了ではない', C.orange)}${pill('DONE — 検証済み', C.mint)}${pill('INCOMPLETE — 未達または未検証', C.gold)}${pill('CANCELLED — Human Stop', C.red)}</div>
   <h5>通知</h5>${table(['種類','表示','用途'], [['Ask','回答まで表示','意図の確認・許可・選点'],['Info / Warning','5 秒で閉じる','進捗・新しい発見'],['Error','確認まで表示','人の対応が必要な異常']])}`,
  tools:() => `<div class="tgrid">${TOOLS.map(([n, g, s, d]) => `<div class="tcard" style="--c:${G[g]}"${tip(`<b>${n}</b><p>${esc(d)}</p>`)}><b>${n}</b><span>${s}</span></div>`).join('')}</div>
   <h5>呼び出しと返却の例</h5><div class="callpair"><div><small>モデルの応答（Tool Call）</small><code>observe_environment(view="front_three")</code><code>robot_status(detail="navigation")</code><em>独立した読み取り → 並列に実行</em></div><i>→</i><div><small>次の API 要求に入る結果</small><code>画像 3 枚 + 領域 Depth + costmap · evidence_id</code><code>地図 · 登録地点 · 現在位置</code><em>結果は前の要求には戻らない</em></div></div>
   <h5>動作と対話の入口 ── robot_action と ask_human</h5>
   <div class="tdeep">
    <section style="--c:${G.robot}"><div class="th"><b>robot_action</b><span>制御の取得 · 委託 · 移動 · 姿勢</span></div>
     <div class="tfn">${['take_control','delegate（1〜12 ステップ）','resume','登録地点 / 臨時 waypoint','相対移動 ≤1 m','旋回 ≤90°','Arm / カメラの観察姿勢'].map(x => `<em>${x}</em>`).join('')}</div>
     <div class="tuse"><small>使用例 · Demo 3「青いケースのところへ」</small>
      <code>robot_action(steps=[<br>&nbsp; waypoint(x=1.30, y=-0.85, from_map="new"),<br>&nbsp; approach(target="case_A", then="observe:near")])</code>
      <code class="ret">→ 2 / 2 DONE · 移動 1.9 m · near 画像 2 枚 + Depth · evidence_id=e42</code></div>
     <ul class="trule"><li>1 応答に 1 回。順次動作は最大 3 つ、途中の失敗・一時停止・異常で即停止</li><li>臨時 waypoint は新しい map 位置から ≤3 m。各ステップで権限と予算を確認</li><li>動作の結果に事後の観測を含められる → Status の繰り返し照会を減らす</li></ul></section>
    <section style="--c:${G.human}"><div class="th"><b>ask_human</b><span>質問 · 選択肢 · 画像 / 地図上の選点</span></div>
     <div class="tfn">${['質問・文章','選択肢 + 推薦','固定画像 + 重要データ','画像上の選点','地図上の選点'].map(x => `<em>${x}</em>`).join('')}</div>
     <div class="tuse"><small>使用例 · 候補をまとめて一度に尋ねる</small>
      <code>ask_human(question="どちらの青いケースですか？",<br>&nbsp; image=front_left@t=12.4s, options=["A（推薦）","B"],<br>&nbsp; pick_point=true)</code>
      <code class="ret">→ Human：A を選択 · 選点 (412, 288) → 候補 waypoint（時効 60 秒）</code></div>
     <ul class="trule"><li>回答は表示し続け、そのまま運動を発しない。沈黙は許可ではない</li><li>選点は固定した視点で、時効と地図上の位置を独立に確認。占有・未知の点は拒否</li><li>得られた waypoint は候補であり、経路全体が空いている証明ではない</li></ul></section>
   </div>`,
  context:() => `<div class="req"><div class="rl" style="--c:${C.blue}"><small>instructions</small><b>SOUL → AGENTS → BODY → ENVIRONMENT → Skill 名称・簡介</b><em>workspace/*.md · 毎回同じ（Prompt Cache）</em></div>
   <div class="rl" style="--c:${C.sky}"><small>tools（独立した欄）</small><b>10 のツールの名称・説明・引数 schema</b><em>tools.py · 実装は送らない</em></div>
   <div class="rl" style="--c:${C.purple}"><small>入力 ① 最初のタスク</small><b>trigger → assessment → intervention → original_task → continuity → memory の使い方</b><em>Trigger ごとに作り直す · 連続記憶を含む</em></div>
   <div class="rl" style="--c:${C.mint}"><small>入力 ② 本 Attempt の履歴</small><b>モデルの発言 · Tool Call · ツール結果（選別済み）</b><em>最初の要求では空</em></div>
   <div class="rl" style="--c:${C.gold}"><small>入力 ③ 末尾の状態</small><b>runtime_state（原目標 · 最新 Plan · 公開の作業状態）→ completion_criteria → budget</b><em>user 役で運ぶが、新しい Human の指示ではない</em></div>
   <div class="rarrow">↓ LLM API Request</div></div>
   <h5>履歴の選別ルール</h5><div class="rules2"><div><b>画像</b><span>直近 2 バッチのモデル応答が呼んだツールの画像はすべて保持。それより前は省略表示（原画像はディスクに残る）</span></div><div><b>読み取り結果</b><span>観測・状態は通常、直近 8 件を完全に保持。古いものはメタ情報に縮める</span></div><div><b>Plan</b><span>履歴中の古い Plan 本文は省き、最新の完全な Plan を末尾に置く</span></div><div><b>参照</b><span>ファイル名や evidence_id は参照にすぎず、本文が入ったことを意味しない</span></div></div>`,
  memory:() => `<div class="scopes"><div class="sc" style="--c:${C.blue}"><b>Run</b><span>複数の Execution の目録。Human の New Run で切り替え</span>
   <div class="sc" style="--c:${C.gold}"><b>Execution</b><span>タスク理解 · Plan · Human の回答 · Attempt の要約 · System 1 の作業証拠。New Execution で切り替え</span>
   <div class="row3">${['A','B','C'].map((a, i) => `<div class="sc" style="--c:${C.orange}"><b>Attempt ${a}</b><span>${['unparsed_request → 委託','checkpoint → 追加の委託','checkpoint → 検収・報告'][i]}</span></div>`).join('')}</div></div></div>
   <div class="sc lt" style="--c:${C.purple}"><b>長期知識</b><span>明示的に search / save。キーワード検索。未審査の経験は Skill に入れない</span></div></div>
   <div class="carry"><div><small>次の Attempt に引き継ぐ</small>${['最新の Plan（revision 付き）','Execution の要約','作業結果と画像の目録','適用中の検収条件'].map(x => pill(x, C.mint)).join('')}</div><div><small>引き継がない</small>${['前回の全会話','前回の画像','Skill 本文','完了の許可'].map(x => pill(x, C.red)).join('')}</div></div>
   <p class="xnote">保存先：scopes.sqlite（範囲・Plan・作業ディレクトリ）· executions/&lt;id&gt;/PLAN.md · Attempt ごとの SDK SQLiteSession。モデルが休んでいる間の System 1 の進捗はコードが記録し、Agent が Plan を更新したようには見せない。</p>`,
  goal:() => `${table(['混同しない 3 つ','答える問い','変え方'], [['Human Goal（goal_contract）','ユーザーは何を求め、どの証拠で完了と言えるか','define。変更は revise ＋ Human の明示的な承認'],['Execution Plan','今回の System 2 は何を担い、どう進め、どこで返すか','Agent が新しい証拠に応じて更新'],['System 1 の作業','下位は次にどの明確なステップを実行するか','提出・制御取得・未完了部分の再開・中間ステップの再計画']])}
   <h5>4 種類の検収</h5>${table(['種類','検査すること','限界'], [['navigation','登録目標と実際の arrival_contract、現在の誤差','代替地点への到着は原終点の到着を証明しない'],['approach','距離・向き・中心ずれ。最後の動作後 30 秒以内の手首と Depth の観測','推定値は観測の質に依存'],['observation','1〜12 条件それぞれの結論と登録済み evidence_id','視野のカバー範囲・物体の重複除去・識別の真値は自動計算しない'],['other','目標を記録できる','汎用の検証器はない。未検証として報告']])}
   <div class="xpills">${pill('DELEGATED ≠ 完了', C.orange)}${pill('DONE = verified', C.mint)}${pill('INCOMPLETE = 不足を明示して報告', C.gold)}</div>`,
  instructions:() => table(['ファイル','いつ入るか','内容'], [
   [`<code>SOUL.md</code>`,pill('毎回', C.blue),'身元・性格・基本的な態度'],[`<code>AGENTS.md</code>`,pill('毎回', C.blue),'職責、分析・実行・検証の原則、制御権と記憶のルール'],[`<code>BODY.md</code>`,pill('毎回', C.blue),'身体・センサー・開放済みの能力'],[`<code>ENVIRONMENT.md</code>`,pill('毎回', C.blue),'シミュレーションの負荷、センサーと地図の解釈'],
   [`<code>SKILL.md</code> の name / description`,pill('毎回', C.blue),'使える Skill の名称と簡介'],[`<code>SKILL.md</code> 本文`,pill('load_skill 後', C.gold),'Skill の全文'],[`<code>references/*.md</code>`,pill('read 後', C.gold),'移動・Arm・知覚・経験・例。ファイル単位'],
   [`<code>maps/&lt;map-id&gt;.md</code>`,pill('ID 一致時', C.orange),'robot_status(environment) で先頭 3000 文字'],[`README · 研究メモ · Python · .env`,pill('入らない', C.red),'人のための文書と実装。API Key は送らない']], 'files'),
  skill:() => `<div class="levels"><div style="--c:${C.blue}"><i>L1</i><b>名称・簡介</b><span>毎回の指示に含まれる。読むべきかの判断に使う</span><code>name: Smart-RoBoskill<br>description: 身体能力の使い方・前提・限界…</code></div>
   <div style="--c:${C.gold}"><i>L2</i><b>SKILL.md 本文</b><span>knowledge(load_skill) の結果として入る。読み込んだことが記録される</span><code># Smart-RoBoskill<br>## 移動の前に…<br>## 観察姿勢…</code></div>
   <div style="--c:${C.orange}"><i>L3</i><b>references/</b><span>knowledge(read) でファイル単位に読む</span><code>navigation.md · movement.md<br>arm.md · perception.md<br>experience.md · examples.md</code></div></div>
   <div class="xpills">${pill('基本的な知覚には Skill 不要', C.mint)}${pill('身体を動かす前に load_skill', C.orange)}${pill('読んでも動作の権限は得ない', C.red)}${pill('Skill は自動で書き換えない', C.purple)}</div>
   <p class="xnote">一度読んだ知識は、その Attempt の履歴に残り続ける。新しい Attempt では自動では再送しない。</p>
   <h5>身体の理解を「スマート → より賢い → 拡張可能」の 3 段階で定義する</h5>
   <div class="sk3"><div style="--c:${C.mint}"><i>01 · Smart Robot Skill</i><b>いまの身体を理解する</b><span>モデルが能力の境界を理解する助けを目指し、あらゆる状況への解決策は目指さない。</span>
     <ul><li>あるスキルが、現在の条件下で適用できるか</li><li>典型的な失敗を予測し、未知の状況を識別できるか</li><li>有効な追加の観測や調整を選べるか</li><li>新しい証拠が出た後、他の能力を壊さずに古い知識を修正できるか</li></ul></div>
    <div style="--c:${C.gold}"><i>02 · Smarter Robot Skill</i><b>履歴から使い方を最適化する</b><span>真の汎用知能とは、スキルを身につけることだけでなく、スキルを学ぶ方法そのものを身につけること。</span>
     <div class="lab2"><div><small>従来のラベル付け</small><span>ロボットがコップを掴む</span><span>把持失敗</span><span>アーム移動</span><span>タスク成功</span></div><i>⇒</i><div class="cz"><small>因果関係のラベル付け</small><span>なぜこの位置？</span><span>位置ずれ？滑る面？</span><span>なぜ方向転換？</span><span>何が成功に寄与？</span></div></div>
     <span class="sm">身体の理解には、実機での実行による較正が必要。</span></div>
    <div style="--c:${C.purple}"><i>03 · Extendable Robot Skill</i><b>必要に応じて能力を補う</b><span>既存の Robot Skill だけでは届かないとき、新しい能力を追加し、同じ形式で接続する。</span>
     <div class="need"><small>必要な情報 ── 解決可能な問題とは何か</small><span>失敗は計画層・知覚層・制御層のどこで起きているか？</span><span>底層のスキルは、条件下で本当に動作を完了できるか？</span><span>経験で使う情報を、ロボットが実際に取得できるか？</span></div></div></div>
   <p class="xnote"><b>「方策を定義しない」とは</b>：Hint・ルール・経験はいずれも Agent の意思決定を変えうる。テストタスクの完全な行動列をあらかじめ固定で書くのではなく、汎用的な身体知識・適用条件・確認方法を提供し、Agent が具体的なタスクの中で意思決定を生成できるようにする。Move-BASE の recovery モードや Nav パッケージにも、似た考え方の定義がある。</p>`,
  maps:() => `<div class="mapex"><small>maps/&lt;map-id&gt;.md（例）</small><code>倉庫エリア。区域 01〜06、登録された長い区域が 7 つ。<br>棚は東西方向に並ぶ。通路 03 は狭い…</code></div>
   <div class="rules2"><div><b>区域の目録 ≠ 7 つの棚</b><span>1 か所から全体が見えるとは限らない。カバー範囲の方法は観測から決める</span></div><div><b>背景 ≠ 観測</b><span>巡回が済んだ証拠にも、実時間の障害物情報にもならない</span></div><div><b>body-details.md</b><span>身体と S0 / S1 の詳細。knowledge(read) で明示的に読む</span></div></div>`,
  control:() => `${table(['状況','仕組み'], [['Classic が新しい指示を解析できない','ready・enabled・活動中の Attempt なし → unparsed_request で直接分析'],['Human の手動 Trigger','今回の分析を明示的に許可。すぐに動作の制御を取るわけではない'],['標準のナビゲーションの失敗・復旧・低進展','先に System 2 を起動するか確認。下位の保護と PB は独立して動く'],['委託した作業の失敗','同じ Run / Execution で直接再分析。完了した結果は保持'],['作業完了かつ analyze_after=true','delegated_checkpoint で起き、証拠の解釈・残りの手配・検収'],['低進展・定期の再確認','30 秒で 15 cm 未満は分析の手がかりで、失敗の結論ではない'],['Human Stop','終了が最優先。自動再開しない']], 'trig')}
   <div class="hand">${[['分析','読み取りのみ',C.purple],['take_control','元の作業を保存・停止しリース取得',C.orange],['delegate','1〜12 ステップを提出 → リース解放 → Attempt 終了',C.orange],['System 1','モデルの心拍なしで実行',C.mint],['checkpoint','次の Attempt',C.gold]].map(([a, b, c]) => `<div style="--c:${c}"><b>${a}</b><span>${b}</span></div>`).join('<i>→</i>')}</div>
   <div class="budget"><span>1 Attempt の上限（介入の予算）</span><b>300</b><small>API 要求</small><b>30</b><small>動作・委託ステップ</small><b>3600</b><small>秒</small></div>`,
  robotsw:() => `<div class="s1s">
    <div class="s1l up" style="--c:${C.purple}"><small>SYSTEM 2</small><span>robot_action · delegate で能力を呼び出し、結果を受け取る</span></div><i>↓↑</i>
    <div class="s1l main" style="--c:${C.mint}"><small>SYSTEM 1 · ロボットの実行と局所的な判断（旧 Lower Side Agent）</small>
     <div class="s1g">${S1_BLOCKS.map(([k, n, d, c]) => `<span style="--t:${c}">${ico(k)}<b>${n}</b><em>${d}</em></span>`).join('')}</div>
     <div class="s1k">${[['移動','goto_pose · move_relative · rotate_relative'],['認識','search_at_place · capture_image · set_camera_pose'],['操作','set_pose · move_lift'],['状態・前提','await_robot_auto_mode · await_robot_stationary']].map(([a, b]) => `<span><b>${a}</b><code>${b}</code></span>`).join('')}</div></div><i>↓↑</i>
    <div class="s1l dn" style="--c:${C.orange}"><small>SYSTEM 0</small><span>モーター制御 · 実時間制御 · センサーの基盤処理</span></div></div>
   <p class="xnote"><b>Robot Skill</b> は、再利用可能な能力単位として整理する考え方。独立した新しい層は必須ではなく、Nav2 などの既存機能・制御インターフェースを活用して構成できる。</p>
   ${table(['System 1 が担うこと','System 2 との関係'], [['Classic の指示解析','解析できない指示を unparsed_request として渡す'],['ナビゲーション・観察・Robot Skill','委託されたステップを順に実行。正常な間はモデルを呼ばない'],['実行前提の確認・停止保護','安全の制限は LLM の判断で上書きできない'],['自己位置推定と標準の復旧（PB）','独立して動作。許可が要る項目は recovery_reply で 1 件ずつ'],['結果の報告','失敗・低進展・checkpoint で System 2 を再び起こす']])}
   <p class="xnote">PB の成功は、その復旧項目が通ったことだけを示す。ナビゲーションの到着やタスク全体の成功の証拠にはならない。</p>`,
  hardware:() => `<div class="hwfig">${robotSVG(true)}</div><div class="hw">${[['移動台車','ナビゲーション・旋回・相対移動',C.mint],['SO101 Arm','カメラ姿勢・操作',C.orange],['昇降機構','観察の高さを変える',C.gold],['LiDAR','costmap・自己位置推定',C.sky],['前方 Depth カメラ','左・中央・右の三方向',C.blue],['手首カメラ','足元・横・近接の確認',C.purple]].map(([a, b, c]) => `<div style="--c:${c}"><b>${a}</b><span>${b}</span></div>`).join('')}</div>
   <p class="xnote">シミュレーションでは画像の頻度が下がることがある。性能の注意だけでは停止の理由にならないが、古い・同期していない画像は精密な距離の判断に使えない。</p>`
 };

 /* ---------- execution example (ideal-room-survey) ---------- */
 const TASK = 'search each shelf in this room, and tell me how many forklift car in the room, also if there is anyone in the room?';
 const PH = ['受付と Trigger','理解と計画','委託','System 1 が実行','証拠の解釈と追加','検収と報告'];
 const M1 = {
  A:[['trigger','unparsed_request'],['assessment','介入可 · 分析は読み取りのみ'],['intervention','タスクを理解し、実行できる作業にして委託する'],['original_task','原文（search each shelf …）'],['continuity','新しい Execution · Run の目録']],
  B:[['trigger','delegated_checkpoint（第 1 バッチ完了）'],['assessment','静止 · 活動中の作業なし'],['intervention','証拠を解釈し、残りを手配するか検収する'],['original_task','原文 · 第 1 バッチの結果'],['continuity','Plan rev 1 · 完了した作業 · 画像の目録']],
  C:[['trigger','delegated_checkpoint（第 2 バッチ完了）'],['assessment','静止 · 活動中の作業なし'],['intervention','証拠を解釈し、残りを手配するか検収する'],['original_task','原文 · 第 2 バッチの結果'],['continuity','Plan rev 2 · 区域ごとのカバー範囲 · フォークリフト候補 1']]
 };
 const STEPS = [
  {ph:0, t:'タスクを受け取る', mode:'none', status:'RECEIVED', flow:[['human','robot','タスクの原文']],
   d:'Human が Dashboard に巡回タスクを入力する。原文はそのまま保存され、System 1 の Classic が解析を試みる。',
   pts:['複合的な巡回は Classic の対応範囲を超えるので、未解析のタスクとして保持する','先に Human へタスクの分解を求めない']},
  {ph:0, t:'Trigger：unparsed_request → Attempt A', mode:'build', attempt:'A', status:'ANALYZING', flow:[['robot','harness','unparsed_request']],
   plan:'なし', goal:'未定義',
   d:'System 2 が ready・enabled で活動中の Attempt がないため Trigger が発火し、現在の Run / Execution に Attempt A を作る。Trigger の理由と今回の職責から、最初のタスク入力 ① を組み立てる。',
   pts:['分析を始めるだけで、まだロボットは動かさない','①のキーの順序は読みやすさのためで、権限の優先順位ではない']},
  {ph:1, t:'API #1：状況を把握する', mode:'request', api:1, flow:[['harness','llm','API #1'],['llm','harness','Tool Call ×3']],
   calls:[['robot_status','detail = navigation'],['robot_status','detail = environment'],['knowledge','load_skill · Smart-RoBoskill']],
   out:'巡回する区域と現在位置を確かめ、身体の使い方の Skill を読み込む。',
   d:'固定の指示・10 のツール定義・入力 ①・末尾の状態 ③ で最初の要求を作る。画像も Skill 本文もまだ入っていない。',
   pts:['独立した読み取りは 1 回の応答でまとめて呼ぶ','毎回先に完全な Status を確認する必要はない']},
  {ph:1, t:'読み取りを並列に実行', mode:'tools', flow:[['harness','robot','読み取り ×3'],['robot','harness','結果']],
   add:[['robot_status(navigation)','実際の地図 · 登録地点 · 現在位置'],['robot_status(environment)','地図の背景：区域 01〜06、登録された長い区域 7 つ'],['knowledge(load_skill)','SKILL.md 本文（参照ファイルは未展開）']],
   d:'Harness が 3 つの読み取りを並列に実行する。結果は次の API 要求の ② に加わる。',
   pts:['区域の目録は「7 つの独立した棚」ではない。1 か所から全体が見えるとも限らない','地図の背景は、巡回が済んだ証拠にはならない']},
  {ph:1, t:'API #2：目標と Plan を決める', mode:'request', api:2, flow:[['harness','llm','API #2'],['llm','harness','Tool Call ×3']],
   calls:[['task_control','define · observation · 3 条件'],['memory','update_execution · Plan rev 1'],['knowledge','read · references/perception.md']],
   out:'見えるフォークリフトを数える（重複する視角は統合）。人の有無を確かめる。見えない範囲は記録する。区域と観察条件を確かめ、分割して巡回する。',
   d:'モデルは結果を読み、原指示から検収条件を作り、今回の Plan を書く。条件は Agent が作るもので、フレームワークに固定の巡回テンプレートはない。',
   pts:['条件：登録区域のカバー範囲と限界 / フォークリフトの重複を除いた数と証拠 / 人の観察結果と証拠','見えない範囲を「無人」とみなさない']},
  {ph:2, t:'API #3：第 1 バッチを委託する', mode:'request', api:3, flow:[['harness','llm','API #3'],['llm','harness','delegate']],
   add:[['task_control(define)','検収契約を登録：observation · 3 条件'],['memory(update_execution)','Plan rev 1 を保存'],['knowledge(read)','perception.md の本文']],
   plan:'rev 1 · 区域を確かめ分割巡回 → 第 1 バッチを委託 → 画像を解釈して補う', goal:'observation · カバー範囲 / フォークリフト / 人',
   calls:[['robot_action','delegate · 6 ステップ（区域 A へ移動 → 撮影 → 区域 B へ…）· analyze_after = true']],
   out:'第 1 バッチを System 1 に委託する。画像が返ってから判断する。',
   d:'前回のツール結果（検収契約・Plan・参照）が ② に入り、③ の Plan と検収条件も更新された状態で要求する。',
   pts:['登録目標の ID はツールから、撮影の視角は対応済みのパラメータから選ぶ','1 回の delegate は最大 12 ステップ']},
  {ph:2, t:'委託の受理 → Attempt A 終了', mode:'end', status:'DELEGATED', acts:6, flow:[['harness','robot','6 ステップ'],['harness','human','DELEGATED']],
   d:'Harness が目標 ID とパラメータを検証し、静止した作業ならリースを自動で取得して受理する。受理後はリースを解放し、コードが Attempt A を終える。受理の確認のためにモデルを呼ばない。',
   pts:['Dashboard の DELEGATED は引き渡しであって完了ではない','Attempt A の対話は SQLiteSession に残る']},
  {ph:3, t:'System 1 が独立して実行', mode:'sleep', flow:[['robot','robot','移動 → 撮影 × 3 区域']],
   d:'標準のナビゲーションが条件を確かめ、カメラを走行姿勢に戻し、costmap を更新してから移動する。到着したらカメラを指定の方向・高さに合わせ、画像・視角・時刻を保存する。進捗はコードが Execution に記録する。',
   pts:['到着は「棚を全部見た」ことを証明しない。保存された画像も、モデルがまだ見ていない','異常時：自己位置の保護で停止 → 再 Trigger → robot_status(health) → PB 実行中なら defer で再確認を予約']},
  {ph:4, t:'Trigger：checkpoint → Attempt B', mode:'build', attempt:'B', status:'ANALYZING', flow:[['robot','harness','delegated_checkpoint']],
   d:'第 1 バッチが DONE で analyze_after=true なので、同じ Execution に Attempt B を作る。① は作り直し、② は新しい対話から始まり、③ は Plan と検収条件を引き継ぐ。',
   pts:['Attempt A の全会話・画像・Skill 本文は自動では再送しない','前回の結論を、新しい実時間の観測として扱わない']},
  {ph:4, t:'API #4：証拠を読む', mode:'request', api:4, flow:[['harness','llm','API #4'],['llm','harness','Tool Call ×2']],
   calls:[['memory','read_observation · 区域 A（画像 3 枚）'],['memory','read_observation · 区域 B（画像 3 枚）']],
   out:'第 1 バッチの画像を区域ごとに確かめる。',
   d:'作業結果と画像の目録から、必要な画像を 1 回に 2〜6 枚ずつ読む。独立したバッチは並列に読む。',
   pts:['画像の数とバッチの上限によって、要求の回数は変わる']},
  {ph:4, t:'API #5：解釈して次のバッチへ', mode:'request', api:5, flow:[['harness','llm','API #5'],['llm','harness','delegate']],
   add:[['memory(read_observation)','区域 A の画像 3 枚 + 視角・時刻', true],['memory(read_observation)','区域 B の画像 3 枚 + 視角・時刻', true]],
   calls:[['robot_action','delegate · 第 2 バッチ 6 ステップ · plan_update rev 2 · analyze_after = true']],
   out:'同じ黄色いフォークリフトが 2 つの視角に写っている。位置と外観から 1 台の候補として記録する。区域 C・D は未観察なので次のバッチで見る。',
   d:'画像が入った ② をもとに解釈し、カバー範囲・対象の証拠・未解決の点を Plan に書き、残りの区域を委託する。',
   pts:['各画像の台数を単純に足さない。不確かなら追加で観察する','完了した区域は、再 Trigger されても最初からやり直さない']},
  {ph:4, t:'第 2 バッチ → Attempt C', mode:'build', attempt:'C', status:'ANALYZING', acts:6, flow:[['robot','robot','第 2 バッチを実行'],['robot','harness','delegated_checkpoint']],
   plan:'rev 2 · 区域 A・B 済み、フォークリフト候補 1、区域 C・D を観察',
   d:'Attempt B は委託の受理で終わり、System 1 が第 2 バッチを実行する。完了すると checkpoint で Attempt C が始まる。',
   pts:['選んだ撮影地点に着けなくても、巡回が失敗したことにはならない。同じ観察ができる別の地点を選べる','ただし失敗の記録は成功に書き換えない']},
  {ph:5, t:'API #6：残りの証拠を読む', mode:'request', api:6, flow:[['harness','llm','API #6'],['llm','harness','Tool Call ×2']],
   calls:[['memory','read_observation · 区域 C'],['memory','read_observation · 区域 D']],
   out:'第 2 バッチの画像を確かめ、すべての登録区域の観察がそろったかを見る。',
   d:'これまでと同じ流れで、第 2 バッチの画像を読む。',
   pts:[]},
  {ph:5, t:'API #7：finish で検収を申請', mode:'request', api:7, flow:[['harness','llm','API #7'],['llm','harness','task_control(finish)']],
   add:[['memory(read_observation)','区域 C の画像 + 視角・時刻', true],['memory(read_observation)','区域 D の画像 + 視角・時刻', true]],
   calls:[['task_control','finish · カバー範囲：登録区域を観察（棚の裏は不可視）· フォークリフト：1 台（重複は統合）· 人：観察されず · evidence_id 付き']],
   out:'全区域に十分な観察がある。条件ごとに結論と証拠を提出する。',
   d:'ロボットは静止し、作業も終わっている。モデルは元の条件ごとに結論と証拠 ID を提出する。',
   pts:['未観察の区域が残るなら INCOMPLETE として不足を報告する。条件を下げて成功にしない']},
  {ph:5, t:'Harness が検収する', mode:'verify', status:'VERIFYING', flow:[['harness','harness','task_assessment']],
   d:'同じタスクか、状態は新しいか、台車は静止しているかを確かめ、各条件に結論があり、引用された証拠が登録済みかを照合する。通れば task_verification を保存する。',
   pts:['検収できるのは「条件と証拠の対応」まで。視覚の計数の正しさや視野の漏れは自動では証明できない']},
  {ph:5, t:'API #8：Human に報告する', mode:'request', api:8, status:'DONE', flow:[['harness','llm','API #8'],['llm','human','最終報告']],
   add:[['task_control(finish)','verified = true · 拒否項目なし']],
   out:'登録された棚の区域を巡回しました。可視範囲でフォークリフトを 1 台確認しました（重複する視角は統合）。人は見つかりませんでした。棚の裏や遮られた範囲は見えないため、部屋に誰もいないとは断言できません。',
   d:'検収結果を受け取ったモデルが、結論・証拠・限界を含む短い報告を作る。System 2 は介入を終える。',
   pts:['数量は説明のための例','Execution に Plan・カバー範囲・判断が残り、確認のためだけの移動や健康診断はしない']}
 ];
 // derive cumulative state for each step
 (() => {
  let attempt = null, items = [], plan = 'なし', goal = '未定義', api = 0, calls = 0, acts = 0, reqInA = 0, status = 'IDLE';
  STEPS.forEach(s => {
   if (s.attempt) { attempt = s.attempt; items = []; reqInA = 0; }
   if (s.add) items = items.map(x => ({...x, fresh:false})).concat(s.add.map(([t, r, img]) => ({t, r, img, fresh:true})));
   else items = items.map(x => ({...x, fresh:false}));
   if (s.plan) plan = s.plan; if (s.goal) goal = s.goal;
   if (s.api) { api = s.api; reqInA++; }
   if (s.calls) calls += s.calls.length;
   if (s.acts) acts += s.acts;
   if (s.status) status = s.status;
   Object.assign(s, {st:{attempt, items, plan, goal, api, calls, acts, reqInA, status}});
  });
 })();

 /* step types (colour in the step list) and rough wall-clock durations — illustrative */
 const SK = {human:['Human 入力',C.pink], trigger:['Trigger · Attempt',C.mint], api:['API 要求',C.purple], tool:['ツール実行',C.sky], handoff:['委託・引き渡し',C.gold], exec:['System 1 実行',C.orange], verify:['Harness 検証',C.blue]};
 const SK_OF = {none:'human', build:'trigger', request:'api', tools:'tool', end:'handoff', sleep:'exec', verify:'verify'};
 const DUR = ['—','<1秒','約6秒','約2秒','約9秒','約7秒','<1秒','約3分','<1秒','約6秒','約10秒','約3分','約6秒','約9秒','<1秒','約7秒'];
 STEPS.forEach((s, i) => { s.kind = i === 11 ? 'exec' : SK_OF[s.mode]; s.dur = DUR[i]; });

 /* ---------- robot execution schematic (top view of the room) ---------- */
 const SIM = {
  home:[40,215], vp:{A:[135,100], B:[325,100], C:[135,200], D:[325,200]},
  look:{A:[-55,90,118], B:[-128,90,118], C:[-90,70,74], D:[-90,70,74]},
  path1:'M40,215 L40,110 L135,100 L325,100', path2:'M325,100 L230,110 L230,190 L135,200 L325,200',
  t1:{A:3.1, B:6}, t2:{C:3.5, D:6}, fork:[228,78]
 };
 const cone = (k) => {
  const [x, y] = SIM.vp[k], [dir, spread, r] = SIM.look[k], a0 = (dir - spread / 2) * Math.PI / 180, a1 = (dir + spread / 2) * Math.PI / 180;
  return `M${x},${y} L${(x + r * Math.cos(a0)).toFixed(1)},${(y + r * Math.sin(a0)).toFixed(1)} A${r},${r} 0 0 1 ${(x + r * Math.cos(a1)).toFixed(1)},${(y + r * Math.sin(a1)).toFixed(1)} Z`;
 };
 function simHTML(i) {
  const moving = i === 7 ? 1 : i === 11 ? 2 : 0;
  const at = i <= 6 ? SIM.home : i <= 10 ? SIM.vp.B : SIM.vp.D;
  const shot = k => (k === 'A' || k === 'B') ? i >= 7 : i >= 11;
  const timing = k => moving === 1 && (k === 'A' || k === 'B') ? SIM.t1[k] : moving === 2 && (k === 'C' || k === 'D') ? SIM.t2[k] : null;
  const reading = (i === 9 || i === 10) ? ['A','B'] : (i === 12 || i === 13) ? ['C','D'] : [];
  const zones = Object.keys(SIM.vp).map(k => {
   const [x, y] = SIM.vp[k], t = timing(k), on = shot(k), cls = `zone${on ? ' shot' : ''}${reading.includes(k) ? ' read' : ''}`;
   return `<g class="${cls}" ${t !== null ? `style="--dl:${t - .3}s"` : ''}><path d="${cone(k)}" class="cone${t !== null ? ' flash' : ''}"/><circle cx="${x}" cy="${y}" r="13" class="vp"/><text x="${x}" y="${y + 4}" class="vpt">${k}</text>${on || t !== null ? `<g class="cam${t !== null ? ' pop' : ''}" transform="translate(${x + 11},${y - 20})"><rect width="15" height="11" rx="2"/><circle cx="7.5" cy="5.5" r="2.6"/></g>` : ''}</g>`;
  }).join('');
  const [fx, fy] = SIM.fork;
  const forkTag = i >= 13 ? 'フォークリフト 1 台（重複を統合）' : i >= 10 ? '候補 1（2 視角）' : '';
  const path = moving ? `<path d="${moving === 1 ? SIM.path1 : SIM.path2}" class="route-run"/>` : '';
  const done = [];
  if (i >= 7) done.push(SIM.path1); if (i >= 11) done.push(SIM.path2);
  const bot = `<g class="bot${i === 3 ? ' ping' : ''}"${moving ? '' : ` transform="translate(${at[0]},${at[1]})"`}>${moving ? `<animateMotion dur="6s" fill="freeze" begin="indefinite" rotate="auto" path="${moving === 1 ? SIM.path1 : SIM.path2}"/>` : ''}<circle r="16" class="halo"/><rect x="-9" y="-8" width="18" height="16" rx="4" class="body"/><path d="M9,-4 L14,0 L9,4z" class="nose"/></g>`;
  const s1 = i === 0 ? 'Classic が解析を試行' : moving ? `実行中 · 第 ${moving} バッチ（6 ステップ）` : i <= 6 ? '待機（静止）' : '待機 · checkpoint 後';
  const s2 = {human:'—', trigger:'Attempt を作成', api:'LLM が推論中', tool:'読み取りを並列実行', handoff:'委託を検証して受理', exec:'休止 — API 要求なし', verify:'検収（コード）'}[STEPS[i].kind];
  return `<div class="sim"><svg viewBox="0 0 460 250" aria-label="ロボットの巡回の模式図">
    <defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#8ea4c8" stroke-opacity=".35" stroke-width="2"/></pattern></defs>
    <rect x="6" y="6" width="448" height="238" rx="12" class="room"/>
    ${i >= 13 ? '<rect x="396" y="8" width="56" height="234" fill="url(#hatch)"/><text x="424" y="236" class="unseen">見えない範囲</text>' : ''}
    ${[[70,34],[260,34],[70,134],[260,134]].map(([x, y]) => `<rect x="${x}" y="${y}" width="130" height="16" rx="3" class="shelf"/>`).join('')}
    <text x="135" y="28" class="lbl">棚 1</text><text x="325" y="28" class="lbl">棚 2</text><text x="135" y="164" class="lbl">棚 3</text><text x="325" y="164" class="lbl">棚 4</text>
    ${done.map(d => `<path d="${d}" class="route-done"/>`).join('')}${path}
    ${zones}
    <g class="fork${i >= 10 ? ' found' : ''}"><rect x="${fx - 11}" y="${fy - 7}" width="22" height="14" rx="2"/><rect x="${fx + 11}" y="${fy - 5}" width="7" height="2"/><rect x="${fx + 11}" y="${fy + 3}" width="7" height="2"/>${i >= 10 ? `<circle cx="${fx}" cy="${fy}" r="19" class="ring"/><text x="${fx}" y="${fy + 32}" class="ftag">${forkTag}</text>` : ''}</g>
    <g class="home"><circle cx="${SIM.home[0]}" cy="${SIM.home[1]}" r="18"/><text x="${SIM.home[0]}" y="${SIM.home[1] + 30}" class="lbl">Home</text></g>
    ${bot}
    ${i >= 13 ? '<text x="236" y="236" class="res">人：観察されず（見えない範囲は断定しない）</text>' : ''}
   </svg>
   <div class="sim-cap"><span><small>System 1</small><b>${s1}</b></span><span><small>System 2</small><b>${s2}</b></span><span><small>撮影済み</small><b>${['A','B','C','D'].filter(shot).join(' · ') || '—'}</b></span><span class="dur"><small>この段階の目安</small><b>${STEPS[i].dur}</b></span></div></div>`;
 }

 /* ---------- icons and small illustrations ---------- */
 const ICO = {
  human:'<circle cx="12" cy="7.2" r="3.6"/><path d="M4.6 21c0-4.3 3.3-7.4 7.4-7.4s7.4 3.1 7.4 7.4"/>',
  mission:'<path d="M7 4h10v17H7z"/><path d="M9.5 2.5h5v3h-5z"/><path d="M9.5 10h5M9.5 13.5h5M9.5 17h3"/>',
  skill:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
  ros:'<circle cx="6" cy="6" r="1.7"/><circle cx="12" cy="6" r="1.7"/><circle cx="18" cy="6" r="1.7"/><circle cx="6" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18" cy="12" r="1.7"/><circle cx="6" cy="18" r="1.7"/><circle cx="12" cy="18" r="1.7"/><circle cx="18" cy="18" r="1.7"/>',
  nav:'<circle cx="12" cy="12" r="7"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/><path d="M12 8.5l2.4 5.8L12 13l-2.4 1.3z"/>',
  eye:'<path d="M4 8h3l1.6-2.4h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.4"/>',
  rec:'<path d="M19 12a7 7 0 1 1-2.1-5"/><path d="M17.5 3.5v4h-4"/>',
  chip:'<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2.5v3.5M15 2.5v3.5M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5"/>'
 };
 const ico = (k, cls = 'ico') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;
 const S1_BLOCKS = [['mission','Mission','タスクの編成',C.gold],['skill','Robot Skill','再利用できる能力',C.mint],['ros','ROS 2','実行基盤',C.sky],['nav','Nav2','移動・自己位置',C.blue],['eye','知覚 · Arm','観察・操作',C.purple],['rec','標準の復旧','PB · 停止保護',C.orange]];
 /* side view of the mobile manipulator (base, lift mast, SO101 arm, cameras, LiDAR) */
 function robotSVG(labels) {
  const body = `<rect x="40" y="166" width="118" height="32" rx="5" class="b"/><rect x="46" y="150" width="104" height="8" rx="2" class="p"/><path d="M50 158v8M146 158v8" class="f"/>
   <circle cx="62" cy="208" r="13" class="w"/><circle cx="136" cy="208" r="13" class="w"/><circle cx="62" cy="208" r="4" class="h"/><circle cx="136" cy="208" r="4" class="h"/>
   <path d="M70 150V40M100 150V40M70 40h30M70 70h30M70 120h30" class="f"/>
   <rect x="64" y="84" width="42" height="14" rx="3" class="lift"/>
   <path d="M100 46l30-14 18 14" class="arm"/><path d="M148 46l8 6M148 46l9-3" class="arm"/><rect x="145" y="40" width="10" height="8" rx="2" class="cam"/>
   <rect x="150" y="126" width="14" height="10" rx="2" class="cam"/><rect x="134" y="158" width="18" height="8" rx="3" class="lid"/>`;
  if (!labels) return `<svg class="robo" viewBox="30 18 140 206" aria-hidden="true">${body}</svg>`;
  // [label, anchor x, anchor y, label y, side]
  const L = [['手首カメラ',155,44,48,'r'],['SO101 Arm',128,33,22,'r'],['前方 Depth カメラ',164,131,128,'r'],['LiDAR',152,162,160,'r'],['昇降機構',64,91,91,'l'],['移動台車',40,182,182,'l'],['マスト',70,60,58,'l']];
  const cl = L.map(([n, ax, ay, ly, s]) => { ax += 66; const lx = s === 'r' ? 248 : 6, ex = s === 'r' ? 244 : 60; return `<g class="cl"><path d="M${ax},${ay} L${ex},${ly}"/><circle cx="${ax}" cy="${ay}" r="2"/><text x="${lx}" y="${ly + 3.5}">${n}</text></g>`; }).join('');
  return `<svg class="robo big" viewBox="0 10 340 220" aria-label="ロボットの構成"><g transform="translate(66,0)">${body}</g>${cl}</svg>`;
 }

 /* ---------- rendering ---------- */
 const nodeHTML = m => {
  const [x, y, w, h] = m.box, c = G[m.g];
  const inner = m.id === 'tools' ? `<div class="mtools">${TOOLS.map(([n, g]) => `<span style="--t:${G[g]}">${n}</span>`).join('')}</div>`
   : m.id === 'context' ? `<div class="mstack">${[['instructions',C.blue],['tools',C.sky],['① タスク入力',C.purple],['② 履歴',C.mint],['③ 最新状態',C.gold]].map(([n, k]) => `<span style="--k:${k}">${n}</span>`).join('')}</div>`
   : m.id === 'control' ? `<div class="mchips">${['分析＝読み取り','take_control','delegate 1〜12','continue · defer','Stop 最優先','300 要求 · 30 動作 · 3600 秒'].map(t => `<span>${t}</span>`).join('')}</div>`
   : m.id === 'human' ? `<span class="mart mhuman">${ico('human')}<i></i></span>`
   : m.id === 'llm' ? `<span class="mart mnn">${system2Background.network()}</span>`
   : m.id === 'robotsw' ? `<div class="mart mblk">${S1_BLOCKS.map(([k, n, , c]) => `<span style="--t:${c}">${ico(k)}${n}</span>`).join('')}</div>`
   : m.id === 'hardware' ? `<span class="mart mrobo">${robotSVG(false)}</span>` : '';
  return `<button class="mod g-${m.g}${h < 60 ? ' small' : ''}" data-mod="${m.id}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;--c:${c}"><span class="mn">${m.name}</span><span class="ms">${m.short}</span><span class="mu">${esc(m.sub)}</span>${inner}</button>`;
 };
 function stageHTML() {
  const ext = e => EXT.has(e[0]) || EXT.has(e[1]) ? ' class="ext"' : '';
  const paths = E.map((e, i) => `<path id="ae${i}"${ext(e)} d="${e[4]}" style="--k:${KIND[e[3]][1]}" marker-end="url(#ah-${e[3]})"/>`).join('');
  const labels = E.map((e, i) => e[7] === 'rot' ? `<text class="el${ext(e) ? ' ext' : ''}" data-e="${i}" transform="translate(${e[5]},${e[6]}) rotate(-90)" text-anchor="middle">${e[2]}</text>` : `<text class="el${ext(e) ? ' ext' : ''}" data-e="${i}" x="${e[5]}" y="${e[6]}" text-anchor="${e[7]}">${e[2]}</text>`).join('');
  const markers = Object.entries(KIND).map(([k, [, c]]) => `<marker id="ah-${k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9z" fill="${c}"/></marker>`).join('');
  return `<div class="stage" id="archStage">
   <div class="frame"><span>ROBOT AGENT HARNESS</span></div>
   <span class="glabel" style="left:775px;top:128px">WORKSPACE · 設定</span><span class="glabel" style="left:480px;top:120px">RUNTIME</span>
   <svg class="edges" viewBox="0 0 1200 640" aria-hidden="true"><defs>${markers}</defs>${paths}${labels}</svg>
   ${M.map(nodeHTML).join('')}
  </div>`;
 }
 function detailHTML(id) {
  const m = byId[id], c = G[m.g], idx = M.indexOf(m);
  const conns = E.filter(e => e[0] === id || e[1] === id).map(e => { const out = e[0] === id, o = byId[out ? e[1] : e[0]]; return `<button data-mod="${o.id}" style="--k:${KIND[e[3]][1]}"><i>${out ? '→' : '←'}</i><b>${o.short}</b><span>${e[2]}</span></button>`; }).join('');
  return `<div class="ad-top"><div class="ad-nav"><button data-mod-step="-1" aria-label="前のモジュール">←</button><span>${idx + 1} / ${M.length}</span><button data-mod-step="1" aria-label="次のモジュール">→</button></div><button class="ad-x" data-mod-close aria-label="閉じる">×</button></div>
   <div class="ad-head" style="--c:${c}"><small>${{llm:'LLM',human:'HUMAN',work:'HARNESS · WORKSPACE',run:'HARNESS · RUNTIME',tools:'HARNESS · RUNTIME',ctrl:'HARNESS · RUNTIME',robot:'ROBOT'}[m.g]}</small><h3>${m.name}</h3><p>${esc(m.sub)}</p></div>
   <div class="www two" style="--c:${c}"><section><span><i>1</i>WHAT · 何か</span><p>${m.what}</p></section><section><span><i>2</i>WHY · なぜ必要か</span><p>${m.why}</p></section></div>
   <div class="ad-ex"><h5>具体例</h5>${EX[id]()}</div>
   ${conns ? `<div class="ad-conn"><h5>接続</h5><div>${conns}</div></div>` : ''}`;
 }

 const LANES = ['human','harness','llm','robot'], LANE_NAME = {human:'Human', harness:'Harness', llm:'LLM', robot:'System 1'}, LANE_C = {human:C.pink, harness:C.mint, llm:C.purple, robot:C.orange};
 function lanesSVG(flow) {
  const X = k => 52 + LANES.indexOf(k) * 112;
  const arcs = flow.map(([a, b, l], i) => {
   const x1 = X(a), x2 = X(b), up = i % 2 === 0, y = up ? 42 : 78;
   const d = a === b ? `M${x1 - 14},${y} C${x1 - 34},${up ? 4 : 116} ${x1 + 34},${up ? 4 : 116} ${x1 + 14},${y}` : `M${x1},${y} C${x1},${up ? 6 : 114} ${x2},${up ? 6 : 114} ${x2},${y}`;
   const lx = a === b ? x1 : (x1 + x2) / 2, ly = up ? 13 : 114;
   return `<path d="${d}" class="lf" style="--k:${LANE_C[b]}"/><text x="${lx}" y="${ly}" text-anchor="middle" class="ll">${l}</text><circle r="4.5" class="lp" style="--k:${LANE_C[b]}"><animateMotion dur="1.6s" repeatCount="indefinite" path="${d}" begin="${i * .5}s"/></circle>`;
  }).join('');
  const active = new Set(flow.flatMap(f => f.slice(0, 2)));
  const nodes = LANES.map(k => `<g class="ln${active.has(k) ? ' on' : ''}" style="--k:${LANE_C[k]}"><rect x="${X(k) - 40}" y="46" width="80" height="28" rx="14"/><text x="${X(k)}" y="64" text-anchor="middle">${LANE_NAME[k]}</text></g>`).join('');
  return `<svg class="lanes" viewBox="0 0 440 122" aria-hidden="true">${arcs}${nodes}</svg>`;
 }
 function ctxPanel(s) {
  const st = s.st;
  const title = {none:'Context はまだない — Attempt が始まっていない', build:`Attempt ${st.attempt} を作成：最初の入力を組み立てる`, request:`API #${st.api} に送る入力`, tools:'ツール結果 → 次の API 要求の ② に加わる', end:`Attempt ${st.attempt} 終了 — 対話は SQLiteSession に保存`, sleep:'モデルは休止中 — API 要求なし', verify:'Harness が検証中 — モデルを呼ばない'}[s.mode];
  const dim = ['none','end','sleep','verify'].includes(s.mode);
  const m1 = st.attempt ? M1[st.attempt].map(([k, v]) => `<span class="${s.mode === 'build' ? 'fresh' : ''}"><em>${k}</em>${v}</span>`).join('') : '<span class="empty">—</span>';
  const m2 = st.items.length ? st.items.map(x => `<div class="hi${x.fresh ? ' fresh' : ''}"><code>${x.t}</code><span>${x.img ? '<i class="img">▣ 画像</i>' : ''}${x.r}</span></div>`).join('') : `<div class="hi empty">${s.mode === 'build' && st.attempt !== 'A' ? '新しい対話 — 前回の会話・画像・Skill 本文は自動で再送しない' : '空 — この Attempt ではまだツールを呼んでいない'}</div>`;
  const fresh3 = s.plan || s.goal ? ' fresh' : '';
  const planRev = /^rev (\d+)/.exec(st.plan), planBody = st.plan === 'なし' ? 'まだない — API #2 で作成し、進捗に応じて更新' : st.plan.replace(/^rev \d+ · /, '');
  const planTag = `<div class="plan-tag${s.plan && s.plan !== 'なし' ? ' fresh' : ''}${st.plan === 'なし' ? ' none' : ''}"><small>PLAN${planRev ? ` · rev ${planRev[1]}` : ''}</small><span>${planBody}</span><em>${planRev ? (s.plan ? '更新' : '継続') : ''}</em></div>`;
  return `<div class="exc-h"><b>${title}</b>${s.mode === 'request' ? `<span class="req">Attempt ${st.attempt} · 要求 ${st.reqInA} / 300</span>` : ''}</div>${planTag}
   <div class="layers${dim ? ' dim' : ''}${st.attempt ? '' : ' off'}">
    <div class="ly" style="--c:${C.blue}"><div class="lk"><small>instructions</small><em>workspace/*.md · 起動時に読込</em></div><div class="lv chips">${['SOUL','AGENTS','BODY','ENVIRONMENT','Skill 簡介'].map(x => `<span>${x}</span>`).join('')}</div></div>
    <div class="ly" style="--c:${C.sky}"><div class="lk"><small>tools</small><em>tools.py · 独立した欄</em></div><div class="lv chips">${TOOLS.map(([n]) => `<span class="t">${n}</span>`).join('')}</div></div>
    <div class="ly" style="--c:${C.purple}"><div class="lk"><small>① タスク入力</small><em>Trigger · 連続記憶</em></div><div class="lv kv">${m1}</div></div>
    <div class="ly grow" style="--c:${C.mint}"><div class="lk"><small>② 本 Attempt の履歴</small><em>対話 · ツール結果（選別済み）</em></div><div class="lv hist">${m2}</div></div>
    <div class="ly" style="--c:${C.gold}"><div class="lk"><small>③ 最新状態（末尾）</small><em>実行状態 · 毎回</em></div><div class="lv kv${fresh3}"><span><em>Plan</em>${st.plan}</span><span><em>Goal</em>${st.goal}</span><span><em>予算</em>要求 ${st.reqInA} / 300 · 動作 ${Math.min(st.acts, 30)} / 30 · ≤ 3600 秒</span></div></div>
   </div>${dim && s.mode !== 'none' ? `<div class="sleep">${{end:'引き渡し済み — 次の Trigger まで、モデルは呼ばれない', sleep:'System 1 が作業中。正常に進む間、API 要求は発生しない', verify:'検証はコードが行う'}[s.mode]}</div>` : ''}`;
 }
 function actPanel(s, i) {
  const tipHTML = `<small>この段階で起きること</small><p>${esc(s.d)}</p>${s.pts.length ? `<ul>${s.pts.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}`;
  return `${lanesSVG(s.flow)}
   <div class="exa-t"><small><i class="kd" style="--t:${SK[s.kind][1]}">${SK[s.kind][0]}</i>STEP ${String(i + 1).padStart(2, '0')} · ${PH[s.ph]}</small><h3>${s.t} <span class="info"${S2UI.tip(tipHTML)}>詳細 ⓘ</span></h3></div>
   ${simHTML(i)}
   ${s.out ? `<div class="say"><small>LLM の判断</small><p>${s.out}</p>${s.calls ? `<div class="calls">${s.calls.map(([n, a]) => `<span><b>${n}</b>${a}</span>`).join('')}</div>` : ''}</div>` : ''}`;
 }

 /* ---------- Design Philosophy (HOW) ---------- */
 const DP = DESIGN_PHILOSOPHY, OV = DP.overall, OVM = Object.fromEntries(OV.map(o => [o.id, o]));
 const GROUP_NAME = {llm:'LLM', human:'HUMAN', work:'HARNESS · WORKSPACE', run:'HARNESS · RUNTIME', tools:'HARNESS · RUNTIME', ctrl:'HARNESS · RUNTIME', robot:'ROBOT'};
 const ovBlock = o => `<button class="ov slim" data-ov="${o.id}" style="--c:${o.c}"><i>${o.n}</i><b>${o.t}</b><small>${o.jp}</small></button>`;
 const EXT = new Set(['llm','human','robotsw','hardware']); // outside the Harness: hidden in the Design Philosophy diagram
 function howIntro() {
  return `<div class="how-intro"><small>02 · DESIGN PHILOSOPHY · HOW</small><h3>どう設計したか ── 各モジュールの設計思想</h3>
   <p>構成図のブロックを選ぶと、そのモジュールの設計思想を表示する。下の Overall Design Philosophy は、一つのモジュールに収まらない、Harness 全体の設計観点。</p>
   <div class="dp2 legend2"><section><span><i>1</i>POSITIONING · 位置づけと期待</span><p>なぜこのモジュールが必要か。何を解決してほしいか。</p></section><section><span><i>2</i>DESIGN &amp; TECHNOLOGY · 設計と技術</span><p>どの設計思想に基づき、どの仕組みと技術で実現するか。</p></section></div>
   <blockquote class="dkey" style="--c:${C.mint}">General-purpose LLM に推論能力が足りないのではない。足りないのは、この一台のロボットへの理解である。</blockquote>
   <p class="xnote">初期の草稿。内容は順次追加・修正する。</p></div>`;
 }
 function howHTML(id) {
  const m = byId[id], P = DP.modules[id] || {pos:'（準備中）', tech:[]}, c = G[m.g], idx = M.indexOf(m);
  const ovs = (P.ov || []).map(k => OVM[k]).filter(Boolean).map(o => `<button data-ov="${o.id}" style="--c:${o.c}"><i>${o.n}</i>${o.t}</button>`).join('');
  return `<div class="ad-top"><div class="ad-nav"><button data-mod-step="-1" aria-label="前のモジュール">←</button><span>${idx + 1} / ${M.length}</span><button data-mod-step="1" aria-label="次のモジュール">→</button></div><button class="ad-x" data-mod-close aria-label="閉じる">×</button></div>
   ${system2Examples.withCards(`<div class="ad-head" style="--c:${c}"><small>DESIGN PHILOSOPHY · ${GROUP_NAME[m.g]}</small><h3>${m.name}</h3><p>${esc(m.sub)}</p></div>`, `module:${id}`)}
   ${P.key ? `<blockquote class="dkey" style="--c:${c}">${P.key}</blockquote>` : ''}
   <div class="dp2" style="--c:${c}"><section><span><i>1</i>POSITIONING · 位置づけと期待</span><p>${P.pos}</p></section><section><span><i>2</i>DESIGN &amp; TECHNOLOGY · 設計と技術</span><ul>${P.tech.map(t => `<li>${t}</li>`).join('')}</ul></section></div>
   ${P.terms ? `<div class="dterms" style="--c:${c}"><h5>キーワードと実例</h5><ul>${P.terms.map((t, j) => `<li><b>${t.k}</b><span>${t.d}</span>${t.ex ? `<button data-term="${id}:${j}">例を見る ▸</button>` : '<em>考え方</em>'}</li>`).join('')}</ul></div>` : ''}
   ${P.hyp ? `<div class="dhyp"><small>検証すべき仮説</small>${P.hyp.map(h => `<span>${h}</span>`).join('')}</div>` : ''}
   ${P.ex ? `<div class="dex"><h5>${P.exTitle || '具体例'}</h5>${typeof P.ex === 'function' ? P.ex() : P.ex}</div>` : ''}
   ${P.note ? `<p class="xnote">${P.note}</p>` : ''}
   ${ovs ? `<div class="dlink"><small>関連する全体の設計観点</small>${ovs}</div>` : ''}
   <button class="dto" data-to-what="${id}">WHAT · このモジュールの構成と動作を見る →</button>`;
 }
 function ovHTML(id) {
  const o = OVM[id], k = OV.indexOf(o);
  const parts = [['PROBLEM / EXAMPLE', '問題・事例', o.problem], ['WHY IT MATTERS', 'なぜ重要か', o.why], ['CORE DESIGN PHILOSOPHY', '核となる設計思想', o.core], ['DESIGN & IMPLEMENTATION', '設計と実装', o.impl]];
  return `<div class="ad-top"><div class="ad-nav"><button data-ov-step="-1" aria-label="前の観点">←</button><span>${k + 1} / ${OV.length}</span><button data-ov-step="1" aria-label="次の観点">→</button></div><button class="ad-x" data-mod-close aria-label="閉じる">×</button></div>
   ${system2Examples.withCards(`<div class="ad-head" style="--c:${o.c}"><small>OVERALL DESIGN PHILOSOPHY · ${o.n}</small><h3>${o.t}</h3><p>${o.jp} ── ${o.sum}</p></div>`, `overall:${id}`)}
   <div class="dp4" style="--c:${o.c}">${parts.map(([en, jp, html], j) => `<section class="rise"><span><i>${j + 1}</i>${en} · ${jp}</span><div>${html || '<p class="xnote">（準備中）</p>'}</div></section>`).join('')}</div>
   <div class="dlink"><small>関連するモジュール</small>${o.mods.map(mid => `<button data-mod="${mid}" style="--c:${G[byId[mid].g]}">${byId[mid].short}</button>`).join('')}</div>`;
 }

 function mount(root, choose) {
  root.innerHTML = `<div class="cx cx-arch"><div class="cx-top"><div class="cx-kicker"><b>02</b> SYSTEM ARCHITECTURE</div><nav class="cx-tags" role="tablist" aria-label="System Architecture">${[['システム構成','WHAT','System Configuration'],['設計思想','HOW','Design Philosophy'],['実行例','EXAMPLE','Execution Example']].map(([n, r, d], k) => `<button class="cx-tag" role="tab" data-key="ar${k}" data-cx-arch="${k}"><i>0${k + 1}</i><span><b>${n}</b><small><em class="role">${r}</em>${d}</small></span></button>`).join('')}</nav></div><div class="cx-body"></div></div>`;
  const cx = root.firstChild, body = cx.querySelector('.cx-body');
  let view = -1, sel = null, ov = null, exStep = 0, exPlay = !S2UI.reduced.matches, exT = 0, lastT = performance.now();

  /* --- configuration --- */
  const how = () => view === 1;
  function renderConfig() {
   const legend = `<span class="legend">${Object.values(KIND).map(([n, c]) => `<span style="--k:${c}"><i></i>${n}</span>`).join('')}</span>`;
   body.innerHTML = how()
    ? `<div class="cfg how"><div class="cfg-stage">${stageHTML()}<section class="overall"><h5>OVERALL DESIGN PHILOSOPHY</h5><div class="ovs">${OV.map(ovBlock).join('')}<span class="ov-add">＋ 今後追加</span></div></section></div><aside class="cfg-detail how-detail paper" aria-live="polite"></aside>
      <div class="cfg-foot"><span class="hint">ブロック・設計観点を選ぶと設計思想 · Esc で全体へ · ← → で順に移動</span></div></div>`
    : `<div class="cfg"><div class="cfg-stage">${stageHTML()}</div><aside class="cfg-detail paper" aria-live="polite"></aside>
    <div class="cfg-foot"><span class="hint">ブロックを選ぶと詳細 · Esc で全体へ · ← → で順に移動</span>${legend}</div></div>`;
   fit(); applySel(false); rise(body);
  }
  function fit() {
   const wrap = body.querySelector('.cfg-stage'), stage = body.querySelector('#archStage'); if (!wrap || !stage) return;
   const mobile = innerWidth < 780, W = wrap.clientWidth, H = mobile ? W * 640 / 1200 : wrap.clientHeight;
   let s, x, y;
   if (how() && (sel || ov) && !mobile) {
    const bx = 140, by = 92, bw = 920, bh = 406, aw = W * .335, gap = 22, o = wrap.querySelector('.overall');
    s = aw / bw; if (o) o.style.width = bw * s + 'px';
    const oh = o ? o.offsetHeight : 0;
    s = Math.min(aw / bw, (H - 10 - gap - oh) / bh);
    const top = Math.max(0, (H - bh * s - gap - oh) / 2), left = (aw - bw * s) / 2;
    x = left - bx * s; y = top - by * s;
    if (o) { o.style.width = bw * s + 'px'; o.style.left = left + 'px'; o.style.top = top + bh * s + gap + 'px'; }
   }
   else if (sel && !mobile) { const aw = W * .335; s = Math.min(aw / 1200, (H - 10) / 640); x = 0; y = Math.max(0, (H - 640 * s) / 2 - 10); }
   else { s = Math.min(W / 1200, H / 640); x = (W - 1200 * s) / 2; y = Math.max(0, (H - 640 * s) / 2); }
   stage.style.transform = `translate(${x}px,${y}px) scale(${s})`;
   if (mobile) wrap.style.height = (640 * s + 4) + 'px';
  }
  function applySel(scrollTop = true) {
   if (how()) return applyHow(scrollTop);
   const stage = body.querySelector('#archStage'), d = body.querySelector('.cfg-detail'); if (!stage) return;
   body.querySelector('.cfg').classList.toggle('open', !!sel);
   stage.classList.toggle('mini', !!sel);
   highlight(sel);
   if (sel) { d.innerHTML = detailHTML(sel); if (scrollTop) d.scrollTop = 0; rise(d); } else d.innerHTML = '';
   fit();
  }
  function highlight(id) {
   const stage = body.querySelector('#archStage'); if (!stage) return;
   const linked = new Set(id ? [id] : []);
   E.forEach((e, i) => { const on = !!id && (e[0] === id || e[1] === id); if (on) { linked.add(e[0]); linked.add(e[1]); } stage.querySelector('#ae' + i).classList.toggle('on', on); stage.querySelector(`[data-e="${i}"]`).classList.toggle('on', on); });
   stage.classList.toggle('focus', !!id);
   stage.querySelectorAll('.mod').forEach(n => { n.classList.toggle('sel', n.dataset.mod === sel); n.classList.toggle('linked', linked.has(n.dataset.mod)); });
  }
  function applyHow(scrollTop = true) {
   const d = body.querySelector('.how-detail'), stage = body.querySelector('#archStage'); if (!d || !stage) return;
   const open = !!(sel || ov);
   body.querySelector('.cfg').classList.toggle('open', open);
   stage.classList.toggle('mini', open); stage.classList.toggle('harness', open); // open: harness keywords only
   body.querySelectorAll('.ovs .ov[data-ov]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ov === ov));
   if (ov) highlightSet(OVM[ov].mods); else highlight(sel);
   if (open) { d.innerHTML = ov ? ovHTML(ov) : howHTML(sel); if (scrollTop) d.scrollTop = 0; rise(d); } else d.innerHTML = '';
   fit();
  }
  function highlightSet(ids) {
   const stage = body.querySelector('#archStage'); if (!stage) return; const set = new Set(ids);
   E.forEach((e, i) => { const on = set.has(e[0]) && set.has(e[1]); stage.querySelector('#ae' + i).classList.toggle('on', on); stage.querySelector(`[data-e="${i}"]`).classList.toggle('on', on); });
   stage.classList.toggle('focus', true);
   stage.querySelectorAll('.mod').forEach(n => { n.classList.remove('sel'); n.classList.toggle('linked', set.has(n.dataset.mod)); });
  }
  /* floating window for a keyword example; the detail panel stays as it is */
  function openTerm(mid, j) {
   const t = DP.modules[mid].terms[j], m = byId[mid]; document.querySelector('.dwin-bg')?.remove();
   const bg = document.createElement('div'); bg.className = 'dwin-bg';
   bg.innerHTML = `<div class="dwin" role="dialog" aria-modal="true" style="--c:${G[m.g]}"><div class="dwin-h"><div><small>${esc(m.name)} · ${esc(t.k)}</small><h4>${t.ex.t}</h4></div><button data-dwin-x aria-label="閉じる">×</button></div>${t.ex.html}</div>`;
   bg.addEventListener('click', e => { if (e.target === bg || e.target.closest('[data-dwin-x]')) bg.remove(); });
   document.body.appendChild(bg); bg.querySelector('[data-dwin-x]').focus();
  }
  function select(id) { sel = id; ov = null; applySel(); }
  function selectOv(id) { ov = id; sel = null; applySel(); }

  /* --- execution example --- */
  function renderExec() {
   body.innerHTML = `<div class="exm">
    <div class="ex-task rise"><small>TASK</small><q>${TASK}</q><span class="jp">各棚を見て回り、部屋にフォークリフトが何台あるか、誰かいるかを教えて。</span><span class="ex-note">理想的な実行を想定した説明例（実測の記録ではない）</span></div>
    <div class="ex-stat rise"></div>
    <nav class="ex-steps rise" aria-label="実行のステップ">${PH.map((p, k) => `<div class="exp"><small>${String(k + 1).padStart(2, '0')} ${p}</small>${STEPS.map((s, i) => s.ph === k ? `<button data-ex="${i}" class="k-${s.kind}" style="--t:${SK[s.kind][1]}"><i>${String(i + 1).padStart(2, '0')}</i><span>${s.t}</span><em>${s.dur}</em></button>` : '').join('')}</div>`).join('')}</nav>
    <div class="ex-legend rise">${Object.values(SK).map(([n, c]) => `<span style="--t:${c}"><i></i>${n}</span>`).join('')}<span class="tot">目安の合計 ≈ 7 分（うち System 1 の実行 ≈ 6 分）</span></div>
    <div class="ex-ctl rise"><button data-ex-play></button><button data-ex-step="-1" aria-label="前のステップ">←</button><button data-ex-step="1" aria-label="次のステップ">→</button><span class="bar"><i></i></span></div>
    <section class="ex-ctx rise"></section>
    <section class="ex-act rise"></section></div>`;
   paintExec(); rise(body);
  }
  function paintExec() {
   const s = STEPS[exStep], st = s.st;
   body.querySelector('.ex-ctx').innerHTML = ctxPanel(s);
   body.querySelector('.ex-act').innerHTML = actPanel(s, exStep);
   body.querySelector('.ex-stat').innerHTML = `<span class="sb s-${st.status.toLowerCase()}">${st.status}</span><span><small>Attempt</small><b>${st.attempt || '—'}</b></span><span><small>API 要求</small><b>${st.api}</b></span><span><small>Tool Call</small><b>${st.calls}</b></span><span><small>委託した動作</small><b>${st.acts}</b></span>`;
   body.querySelectorAll('[data-ex]').forEach(b => { const k = +b.dataset.ex; b.classList.toggle('now', k === exStep); b.classList.toggle('done', k < exStep); });
   const p = body.querySelector('[data-ex-play]'); p.textContent = exPlay ? 'Ⅱ' : '▶'; p.setAttribute('aria-label', exPlay ? '一時停止' : '再生');
   const now = body.querySelector('.ex-steps .now'), nav = body.querySelector('.ex-steps');
   if (now && nav) { const r = now.offsetTop - nav.clientHeight / 2; nav.scrollTo({top: r, behavior: 'smooth'}); }
   const h = body.querySelector('.ex-ctx .hist'); if (h) h.scrollTop = h.scrollHeight;
   body.querySelectorAll('.sim animateMotion').forEach(a => { try { a.beginElement(); } catch (_) {} });
  }
  function goEx(i, stop = true) { exStep = (i + STEPS.length) % STEPS.length; exT = 0; if (stop) exPlay = false; paintExec(); }
  const inView = () => { const r = root.getBoundingClientRect(); return r.top < innerHeight * .5 && r.bottom > innerHeight * .5; };
  function tick(now) {
   const dt = Math.min(100, now - lastT); lastT = now;
   if (view === 2 && exPlay && inView() && !document.hidden) {
    exT += dt; const bar = body.querySelector('.ex-ctl .bar i'); if (bar) bar.style.width = Math.min(100, exT / 6500 * 100) + '%';
    if (exT > 6500) { if (exStep === STEPS.length - 1) { exPlay = false; paintExec(); } else goEx(exStep + 1, false); }
   }
   requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  /* --- events --- */
  root.addEventListener('click', e => {
   const t = e.target.closest('button');
   if (!t) { if (view <= 1 && (sel || ov) && e.target.closest('.cfg-stage') && !e.target.closest('.mod')) select(null); return; }
   const d = t.dataset;
   if (d.cxArch !== undefined) { choose(+d.cxArch); return; }
   if (d.mod) { select(sel === d.mod && t.classList.contains('mod') ? null : d.mod); return; }
   if (d.ov) { selectOv(ov === d.ov && t.classList.contains('ov') ? null : d.ov); return; }
   if (d.ovStep) { const k = OV.findIndex(o => o.id === ov); selectOv(OV[(k + +d.ovStep + OV.length) % OV.length].id); return; }
   if (d.toWhat) { const id = d.toWhat; setView(0); select(id); choose(0); return; }
   if (d.modClose !== undefined) { select(null); return; }
   if (d.modStep) { stepMod(+d.modStep); return; }
   if (d.term) { const [mid, j] = d.term.split(':'); openTerm(mid, +j); return; }
   if (d.ex !== undefined) { goEx(+d.ex); return; }
   if (d.exStep) { goEx(exStep + +d.exStep); return; }
   if (d.exPlay !== undefined) { exPlay = !exPlay; if (exPlay && exStep === STEPS.length - 1) exStep = 0; exT = 0; paintExec(); }
  });
  root.addEventListener('mouseover', e => { if (view > 1 || sel || ov) return; const m = e.target.closest('.mod'); highlight(m ? m.dataset.mod : null); });
  root.addEventListener('mouseleave', () => { if (view <= 1 && !sel && !ov) highlight(null); });
  function stepMod(k) { const i = sel ? M.findIndex(m => m.id === sel) : -1; select(M[(i + k + M.length) % M.length].id); }
  addEventListener('keydown', e => {
   if (!inView() || e.target.closest?.('input,textarea,select') || e.metaKey || e.ctrlKey || e.altKey) return;
   if (e.key === 'Escape' && document.querySelector('.dwin-bg')) { document.querySelector('.dwin-bg').remove(); e.stopImmediatePropagation(); return; }
   if (view <= 1 && e.key === 'Escape' && (sel || ov)) { select(null); return; }
   if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
   const k = e.key === 'ArrowRight' ? 1 : -1;
   if (view <= 1 && sel) { stepMod(k); e.preventDefault(); e.stopImmediatePropagation(); }
   else if (view === 1 && ov) { const j = OV.findIndex(o => o.id === ov); selectOv(OV[(j + k + OV.length) % OV.length].id); e.preventDefault(); e.stopImmediatePropagation(); }
   else if (view === 2) { goEx(exStep + k); e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  addEventListener('resize', () => { if (view <= 1) fit(); });

  function setView(i) {
   view = i; cx.querySelectorAll('.cx-tag').forEach((b, k) => b.setAttribute('aria-selected', k === i));
   cx.classList.toggle('is-exec', i === 2); cx.classList.toggle('is-how', i === 1);
   if (i <= 1) renderConfig(); else { exT = 0; renderExec(); }
  }
  return {
   show(i) { if (i !== view) setView(i); },
   openRecord(id) {
    id = {lease:'control', trigger:'control', verify:'goal', skills:'skill'}[id] || id;
    if (!byId[id]) return false;
    if (view !== 0) setView(0);
    select(id); return true;
   },
   seekExec(i) { goEx(i); }
  };
 }
 return {mount};
})();
