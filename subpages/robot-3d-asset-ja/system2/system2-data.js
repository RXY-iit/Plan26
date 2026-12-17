/* System 2 · Robot Agent Harness — content. Based on system2-config.md (2026-12-15).
   Implemented mechanisms and future goals are kept apart; nothing here is a measured result. */
const C={purple:'#b6a2ff',blue:'#9ebdff',mint:'#8be0ce',orange:'#efb879',pink:'#f3a6c8',red:'#ff8f7f',sky:'#8fc6ff',gold:'#e4c88e'};

const SECTIONS=[
 {key:'background',name:'Background & Motivation',index:'01 / BACKGROUND & MOTIVATION',hud:'01 / BACKGROUND',steps:['Overview','Why Robot Harness?','Why Robot-specific Harness?']},
 {key:'architecture',name:'System Architecture',index:'02 / SYSTEM ARCHITECTURE',hud:'02 / ARCHITECTURE',steps:['System Config','Design Philosophy','Execution Example']},
 {key:'demos',name:'Demonstrations',index:'03 / DEMONSTRATIONS',hud:'03 / DEMONSTRATIONS',steps:['Demo 1','Demo 2','Demo 3']},
 {key:'evaluation',name:'Evaluation',index:'04 / EVALUATION',hud:'04 / EVALUATION',steps:['Overview','Controllability','Success Rate','Cost & Efficiency']}
];

const POINTS=['同じ Failure に対して、異なる原因を理解する','情報不足に対する能動的な情報収集（Active Perception）','状況に応じたアルゴリズムの選択','異なる Robot Skill の組み合わせ（Cross-skill Composition）','タスク目的の再解釈（Goal Reinterpretation）','失敗経験の蓄積と再利用'];
const HYPOTHESES=[
 {en:'Failure Understanding',jp:'異なる原因の理解',color:C.red,text:'同じ「進まない」でも、動的障害物・静的障害物・地図の残像など原因は異なる。RGB・Depth・LiDAR・costmap と同じ Execution の履歴を突き合わせ、待機・迂回・再確認を選び分ける。',demo:'Demo 1'},
 {en:'Active Perception',jp:'能動的な情報収集',color:C.sky,text:'足りない情報を自分で取りに行く。front_three による三方向観察、Arm カメラの see_ground / see_left / see_right、領域 Depth。取得できる情報は先に取得し、独立した問い合わせはまとめて並行に行う。',demo:'Demo 1 · 3'},
 {en:'Algorithm Selection',jp:'実行方法の選択',color:C.orange,text:'同じ目標でも、求める精度と状況に応じて Nav2・臨時 waypoint・相対移動を使い分ける。Nav2 の許容誤差では届かない精度は、観察と小さな相対移動で詰める。',demo:'Demo 2'},
 {en:'Skill Composition',jp:'能力の組み合わせ',color:C.mint,text:'観察姿勢・移動・Human 選点など、前提が明確な動作を順序付けて組み合わせる。1 応答の robot_action は最大 3 つの順次動作まで。新しい観測で判断が分かれる分岐は事前に並べない。',demo:'Demo 3'},
 {en:'Goal Reinterpretation',jp:'タスク目的の再解釈',color:C.purple,text:'曖昧な指示を、意図・成功条件・実行可能性・環境から解釈する。候補と推薦を示して関連する質問をまとめて尋ねる。承認済みの検収条件を黙って緩めない。',demo:'Demo 3'},
 {en:'Experience Reuse',jp:'経験の再利用',color:C.gold,text:'Execution Plan と Run 目録で判断の連続性を保つ。Long-term Memory は明示的に保存・検索し、未審査の履歴として扱う。正式な Skill は自動では書き換えない。',demo:'全 Demo（補助）'}
];

/* Architecture details (used by system2-arch.js node panels) */

const CONFIG_FILES=[
 {name:'SOUL.md',kind:'固定指示',color:C.purple,text:'Agent の身元・責務・基本的な立場。'},
 {name:'AGENTS.md',kind:'固定指示',color:C.purple,text:'分析・証拠集め・やり取り・実行・制御に共通する約束。フォークリフトや停止線のための固定 SOP ではない。'},
 {name:'BODY.md',kind:'固定指示',color:C.mint,text:'現在の機体・センサー・能力の基礎。'},
 {name:'ENVIRONMENT.md',kind:'固定指示',color:C.sky,text:'シミュレーションでの運用、RTX 4090 の共有負荷、解像度・周波数を下げている背景、センサーの解釈の限界。Skill の本文には重複させない。'},
 {name:'skills/roboskill/',kind:'必要時に取得',color:C.gold,text:'Smart-RoBoskill。メタデータ → knowledge(load_skill) で本文 → 参照ファイル。'},
 {name:'maps/<map-id>.md',kind:'任意',color:C.orange,text:'地図 ID が完全一致したときだけ読む人手の背景情報。リアルタイムの障害物情報や授権としては扱わない。'}
];
const PRINCIPLES=[
 ['Task Analysis','意図・成功条件・実現可能性・環境を合わせて考え、要求・事実・仮定を分ける。検収に影響する曖昧さを明確にする。'],
 ['Information Gathering','取得できる情報はまず自分で取得する。独立した問い合わせはまとめ、既知と不足を整理し、まだ有効な証拠は再利用する。'],
 ['Human Interaction','意図を合理的に推測し、候補と推薦を示して関連する質問をまとめて尋ねる。推薦も沈黙も授権ではない。'],
 ['Task Execution','実行の手順が決まっている部分は範囲の限られたプログラム的な手順に任せ、新しい観測を理解して決める動作は次の判断に残す。']
];

const CONTEXT_LAYERS=[
 {name:'Fixed Prefix',jp:'固定前置部',items:'SOUL / AGENTS / BODY / ENVIRONMENT / Skill Metadata / Tool Schema',color:'#9ebdff',note:'毎回同じ。Prompt Cache に有利（効果は API usage で確認）。'},
 {name:'Initial Task Context',jp:'最初のタスク入力',items:'Goal / Trigger / Task / History Summary',color:'#b6a2ff',note:'Trigger の理由、状態評価、ユーザーの原文、直近 2 回の Skill 結果、Execution / Run の要約。'},
 {name:'Filtered SDK History',jp:'選別した SDK 履歴',items:'Messages / Tool Calls / Tool Results',color:'#8be0ce',note:'画像は直近 2 回分、スナップショットは直近 8 件を完全に保持。古いものは履歴タグ付きの要約。'},
 {name:'Current Execution State',jp:'末尾の作業状態',items:'Handoff / Progress / Verification / Budget',color:'#e4c88e',note:'自由形式の Plan と revision、元の goal、検収条件、直近の結果。固定の環境スナップショットは含めない。'}
];
const HANDOFF=[
 ['understanding','現在のタスク理解。変われば revision を上げる。承認済みの検収条件は黙って変えない。'],
 ['known','事実・仮説を最大 6 件。human / observation / assumption の区別、証拠の参照、task / pose / scene の適用範囲。'],
 ['open_questions','未解決の問いを最大 4 件。'],
 ['next_step · verify_next · replan_if','次の一手、次の回に確かめること、何が変われば計画し直すか。'],
 ['after_action_observation','動作が成功したら front / near / turn の観察を自動で取り、動作結果と一緒に返す。']
];

const TOOL_CATS={status:['状態',C.blue],observe:['観察・環境',C.sky],action:['動作',C.orange],human:['人とのやり取り',C.pink],memory:['知識・記憶',C.purple],verify:['検証',C.mint],safety:['安全',C.red],diag:['診断',C.gold]};
const TOOLS=[
 {name:'observe_environment',cat:'observe',short:'RGB・Depth・costmap・LiDAR',text:'RGB、領域 Depth、costmap、LiDAR をまとめて取得。near / turn では手首カメラの画像を加え、観察の向きを能動的に切り替えられる。',rules:['front_three は停止して制御を得た後に前左・中央・前右を順に撮る。同時刻のパノラマではない','前方の RGB と Depth はサイズと時間差（≤0.25 秒）を確認し、合わなければ 1 回撮り直す','最近点や膨張の縁を、車輪の前の物体までの距離と同一視しない','地面への投影は平面の仮定に依存し、実測の深度ではない']},
 {name:'robot_action',cat:'action',short:'接管・移動・Arm 姿勢・再開',text:'制御の取得、登録地点や臨時 waypoint へのナビゲーション、相対移動、Arm / カメラの観察姿勢、元タスクの再開、一時停止中のサブタスクの処理。',rules:['1 応答 1 回、順次動作は最大 3 つ。各ステップで権限と予算を確認する','失敗・一時停止・取消・異常ですぐ止まる','相対移動 ≤1 m、旋回 ≤90°','臨時 waypoint は新しい map 位置から ≤3 m','Arm：see_ground / see_left / see_right / see_front / see_upside']},
 {name:'robot_status',cat:'status',short:'必要時の状態問い合わせ',text:'通常は必要なときだけ問い合わせる。起動時や毎ステップの前提確認ではない。異常の調査や全体把握には summary / health、具体的な情報は navigation / arm / environment を直接使う。',rules:['個別の問い合わせは無関係な完全状態を付けて返さない']},
 {name:'task_control',cat:'verify',short:'検収条件の定義・検証',text:'検収条件の定義と、承認を得た改訂、完了の検証、再確認の予約。',rules:['目標を緩めて失敗を隠すことはできない','既存の検収条件の変更には人の承認が必要','観察による確認は参照と完全性のみ検証し、内容の正しさはモデルの判断と実測で確かめる']},
 {name:'ask_human',cat:'human',short:'質問・選択肢・画像上の選点',text:'質問、選択肢、文章、固定した画像と重要なデータ。候補点の確認や、画像・地図上での選点に対応する。',rules:['回答はそのまま運動を発しない','選点は固定した視点で、独立した時効と位置の確認を行う','期限切れの点や占有・未知の地図点は拒否する','得られた waypoint は候補であり、経路全体が空いている証明ではない']},
 {name:'warn_human',cat:'human',short:'新しい発見の通知',text:'新しく分かったことを提出する。重複する健康状態・復旧の通知はフレームワークが抑制する。',rules:[]},
 {name:'memory',cat:'memory',short:'Plan・履歴・長期記憶',text:'自由形式の Execution Plan を保守し、read_plan で読む。Execution / Run、過去の画像、長期記録を検索し、審査待ちの経験を保存する。',rules:['expected_revision で同時上書きを防ぐ。競合したら read_plan して統合','変化がなければ書き直さない']},
 {name:'knowledge',cat:'memory',short:'Skill と参照の読み込み',text:'名前を指定して Skill を読み込み、許可された参照用 Markdown を読む。固定指示の四ファイルは重ねて返さない。',rules:[]},
 {name:'terminal',cat:'diag',short:'読み取り専用の診断',text:'許可リストに限った読み取り専用の診断。8 秒でタイムアウト。',rules:['任意のシェルではない','動作を発行しない・秘密情報を読まない']},
 {name:'emergency_stop',cat:'safety',short:'ソフトウェア停止',text:'シミュレーション上のソフトウェア取消、停止の確認、自動介入の無効化。Skill もリースも不要。',rules:['ハードウェアの非常停止と同じではない']}
];

const LIFECYCLE=[
 {name:'Trigger',en:'TRIGGER',color:C.pink,lease:false,text:'分析を始めるきっかけ。開始してよいかどうかはコードが判断する。',rows:[['Classic が解析できない','補助がオンでサービスが使えれば、直接 System 2 へ'],['Recovery・失敗 / 30 秒で 15 cm 未満 / 連続 180 秒の移動 / 予約した再確認','まず Human に開始を確認。Start で分析、Ignore や無回答なら接管しない。同じタスク・理由は重複させない'],['Human の手動 Trigger','分析の授権。接管は別に制御の確認を通る']]},
 {name:'Load',en:'LOAD',color:C.gold,lease:false,text:'タスクと連続した記憶を読み込む。Run の全 Execution の短い目録と、現在の Execution の Plan を復元する。',rows:[['Plan がある','直近 1 件の Attempt 要約のみを添える'],['Plan がない古い記録','直近 5 件を残す'],['詳細','必要に応じて検索する']]},
 {name:'Analyze',en:'ANALYZE',color:C.purple,lease:false,text:'分析し、必要な証拠を取りに行く。元のタスクはこの間も動き続けてよい。',rows:[['独立した読み取り','同じ応答の中で並行に実行'],['環境','観察ツールを呼んだときだけ更新'],['ラベル','hypothesis / revalidate は事実の証明でも運動の許可でもない']]},
 {name:'Decide',en:'OBSERVE · ASK · TAKE OVER',color:C.orange,lease:true,text:'観察を続ける・Human に尋ねる・接管して調整する、のいずれかを選ぶ。接管するときだけ制御権のリースを取り、元の実行を取り消す。元の目標は保持する。',rows:[['取消の引き継ぎ','Nav2 の結果が終状態になるまで待つ。確認できるまで代わりの goal を送らない'],['事前確認','停止・AUTO・制御権・アームの振り回し空間'],['予算','300 要求 / 30 動作 / 3600 秒。尽きたら中断として報告し、ナビゲーション失敗とは扱わない']]},
 {name:'Verify',en:'VERIFY',color:C.mint,lease:true,text:'元の目標に対して検証する。子の動作の DONE は元タスクの完了を意味しない。',rows:[['検収の基準','navigation_contract.py が目標座標と地図設定の許容誤差（既定 0.25 m / 0.45 rad）を一元的に読む'],['契約の指紋','座標や許容誤差が変わった古い呼び出しは拒否する'],['完了','新しい map 位置で元の目標との誤差を測る']]},
 {name:'Release',en:'SAVE · RELEASE',color:C.blue,lease:false,text:'要約を保存し、制御を解放する。要求の入出力・イベント・画像・計測・token 使用量を記録する。',rows:[['記録先','debug-output/system2/<attempt_id>/'],['Plan','Execution の範囲で次の Attempt に引き継ぐ'],['要約','対話の連続性を助けるが、リアルタイムの状態や新しい授権の代わりにはならない']]}
];

const MEMORY_SCOPES=[
 {name:'Run',color:C.orange,r:3.05,text:'実験・運用のひとまとまり。複数の Execution を含む。Human が New Run で切り替える。'},
 {name:'Execution',color:C.gold,r:2.3,text:'続いているタスク・やり取りの範囲。New Execution / New Run を押さない限り続き、Trigger やサービスの再起動では切り替わらない。'},
 {name:'Attempt',color:C.purple,r:1.6,text:'Trigger ごとに作られる一回の分析。独立した SDK 対話・ログ・制御の帰属を持つ。'},
 {name:'API Request / Tool Call',color:C.sky,r:1.05,text:'Attempt の中の一回のモデル要求と一回のツール呼び出し。1 回の要求が複数のツール呼び出しを生むことがある。'}
];
const STORES=[
 ['Attempt の対話','SDK SQLiteSession にモデルとツールの履歴。execution-state.json に公開できる作業状態。'],
 ['Execution / Run の連続記憶','scopes.sqlite に範囲・Plan / revision・要約。読みやすい Plan の写しは executions/<id>/PLAN.md（データベースが正）。'],
 ['Long-term Memory','独立した memory.sqlite。明示的に search / save、キーワード検索は最大 5 件。過去・未審査として扱う。'],
 ['証拠と使用量','debug-output/system2/<attempt_id>/ に要求の入出力・イベント・画像・計測・token 使用量。Report で照合する。']
];

/* Demonstrations · conceptual simulation, positions in scene units */
const DEMOS=[
 {id:'failure',name:'Demo 1',title:'原因の理解',en:'Failure Understanding',color:C.red,
  task:'Shelf の前まで移動する（許容 0.25 m / 0.45 rad）',
  intro:'同じ「進まない」に、原因の違う三つの状況を用意する。System 2 は観測と履歴を組み合わせて原因を区別し、対応を変えられるか。',
  variants:[{id:'forklift',name:'作業者',jp:'動的な障害物'},{id:'box',name:'箱',jp:'静的な障害物'},{id:'ghost',name:'地図の残像',jp:'センサー由来'}],
  start:[-3.3,0],goal:[2.75,0],face0:[4,0]},
 {id:'flexible',name:'Demo 2',title:'実行方法の変更',en:'Flexible Execution',color:C.orange,
  task:'作業台の停止線の 5 cm 手前で止まる',
  intro:'Nav2 の許容誤差（0.25 m）では cm 単位の停止は保証できない。System 2 は粗い移動と、観察を挟んだ小さな相対移動に実行方法を切り替えられるか。',
  start:[-3.3,.2],goal:[2.55,0],face0:[4,.2]},
 {id:'compose',name:'Demo 3',title:'能力の組み合わせ',en:'Skill Composition',color:C.mint,
  task:'「棚の横にある青いケースのところへ行って」',
  intro:'目標が曖昧で、前方カメラからは遮られている。System 2 は観察姿勢・Human の選点・移動を組み合わせ、目的を確かめながら到達できるか。',
  start:[-3.3,.4],goal:[1.3,-.85],face0:[0,0]}
];
/* step: p = robot position at end of step, face = look-at point, fx = visual effects, ev = events [kind, text, api] */
function demoSteps(demo,variant){
 if(demo==='failure'){
  const head=[
   {t:'Nav2 で移動中',sub:'既存の Mission',p:[-1.05,0],face:[4,0],fx:['nav'],ev:[['robot','Mission: Shelf へナビゲーション開始']],say:'System 2 は待機中。元のシステムだけで動いている。'},
   {t:'Trigger',sub:'30 秒で 15 cm 未満',p:[-1.05,0],face:[4,0],fx:['nav','trigger'],ev:[['human','Ask: System 2 で分析しますか？ → Start']],say:'進捗の監視が「30 秒で 15 cm 未満」を検出。まず Human に開始を確認する。Start は分析の授権であり、まだ接管ではない。'},
   {t:'観察',sub:'並行に取得',p:[-1.05,0],face:[4,0],fx:['cone','scan','costmap'],sel:2,ev:[['observe','observe_environment(front)',1],['status','robot_status(navigation)',1]],say:'独立した読み取りを同じ応答で並行に実行。RGB・領域 Depth・LiDAR・costmap をまとめて受け取る。'}
  ];
  const tail={
   forklift:[
    {t:'判断',sub:'動的な障害物',p:[-1.05,0],face:[4,0],fx:['cone','label'],ev:[['memory','memory: Execution の履歴を検索',2]],say:'RGB で通路を横切る作業者を確認。同じ Execution の 10 分前にも通過している。一時的な遮断と判断し、接管せずに待つ。',known:['observation: 前方 0.6 m に作業者','observation: Depth と LiDAR が一致','human: 原目標は Shelf 前（変更なし）']},
    {t:'待機・再観察',sub:'接管しない',p:[-1.05,0],face:[4,0],fx:['cone','wait','move-forklift'],ev:[['observe','observe_environment(front)',3]],say:'元のタスクは継続したまま、30 秒後に再観察。作業者が離れ、通路が空いたことを確認。'},
    {t:'元のタスクを継続',sub:'Nav2',p:[2.75,0],face:[4,0],fx:['nav','gone-forklift'],sel:0,ev:[['robot','Nav2 が元のゴールへの移動を再開']],say:'元の実行は取り消していないので、そのまま Shelf へ進む。'},
    {t:'検証',sub:'原目標の誤差',p:[2.75,0],face:[4,0],fx:['verify','gone-forklift'],ev:[['verify','task_control(finish) 誤差 0.08 m / 0.06 rad',4]],say:'新しい map 位置で原目標との誤差を測り、許容範囲内を確認。要約を保存して終了。'}
   ],
   box:[
    {t:'判断',sub:'静的な障害物',p:[-1.05,0],face:[4,0],fx:['cone','label'],ev:[['observe','observe_environment(front_three)',2]],say:'三方向の観察で、置かれた箱が通路を塞いでいると確認。待っても空かない。左側に通れる幅がある。',known:['observation: 箱 1.0 × 1.0 m・静止','observation: 左側に通行可能な幅','human: 原目標は Shelf 前']},
    {t:'接管・迂回',sub:'臨時 waypoint ≤3 m',via:[[-.6,-1.4]],p:[1.05,-1.55],face:[2.5,-1.55],fx:['lease','detour'],sel:0,ev:[['robot','robot_action: 接管 → 臨時 waypoint',3]],say:'停止・AUTO・制御権を確認してリースを取得。元の実行を取り消すが、元の目標は保持。新しい map 位置から 3 m 以内の waypoint へ。'},
    {t:'原目標へ',sub:'元のゴール',p:[2.75,0],face:[4,0],fx:['lease','nav2'],sel:0,ev:[['robot','robot_action: 登録地点 Shelf へ',4]],say:'中間 waypoint への到着は完了ではない。元の Shelf の目標へ移動する。'},
    {t:'検証・解放',sub:'原目標の誤差',p:[2.75,0],face:[4,0],fx:['verify'],ev:[['verify','task_control(finish) 誤差 0.11 m / 0.09 rad',5]],say:'原目標の許容範囲内を確認し、制御を解放。'}
   ],
   ghost:[
    {t:'判断',sub:'地図の残像',p:[-1.05,0],face:[4,0],fx:['cone','label'],ev:[['status','robot_status(environment)',2]],say:'costmap は占有だが、RGB・Depth・LiDAR には何も写らない。直前にカメラが中立位置を離れ、点群が止まっていた。古い地図の可能性。',known:['observation: costmap のみ占有','observation: 画像と距離に物体なし','assumption: 点群の一時停止による残像']},
    {t:'地図の更新を待つ',sub:'ROS が自動で消去',p:[-1.05,0],face:[4,0],fx:['cone','wait','clear-costmap'],ev:[['observe','observe_environment(front)',3]],say:'地図の消去は ROS 側の仕組み。モデルが自分で消すのではなく、更新中は「地図は使えない」と扱い、更新後に再観察する。'},
    {t:'元のタスクを継続',sub:'Nav2',p:[2.75,0],face:[4,0],fx:['nav','cleared'],sel:0,ev:[['robot','Nav2 が元のゴールへの移動を再開']],say:'残像が消え、元の実行のまま進む。'},
    {t:'検証',sub:'原目標の誤差',p:[2.75,0],face:[4,0],fx:['verify','cleared'],ev:[['verify','task_control(finish) 誤差 0.07 m / 0.05 rad',4]],say:'原目標の許容範囲内を確認して終了。'}
   ]
  };
  return head.concat(tail[variant]||tail.forklift);
 }
 if(demo==='flexible')return [
  {t:'Trigger',sub:'Classic が解析不能',p:[-3.3,.2],face:[4,.2],fx:['trigger'],ev:[['human','指示「停止線の 5 cm 手前で止まって」'],['robot','Classic: 解析不能 → System 2']],say:'既存の Mission では「停止線の 5 cm 手前」を解釈できない。補助がオンなので直接 System 2 へ。'},
  {t:'検収条件',sub:'先に定義',p:[-3.3,.2],face:[4,.2],fx:['line','band'],ev:[['verify','task_control(define) 停止線まで 0.05 ± 0.02 m',1]],say:'成功条件を先に決める。Nav2 の到着（0.25 m）とは別の基準。検収条件を後から緩めることはできない。'},
  {t:'粗い移動',sub:'Nav2 + near 観察',p:[1.55,.05],face:[4,0],fx:['lease','nav','line','band','tol'],sel:0,ev:[['robot','robot_action: 接管 → 作業台前 waypoint（成功後 near）',2]],say:'Nav2 で作業台の前まで。到着後に near の観察を自動で取るよう指定し、次の要求で結果と画像をまとめて受け取る。'},
  {t:'足元を測る',sub:'see_ground',p:[1.55,.05],face:[4,0],fx:['lease','ground','line','band','measure:0.95'],sel:1,ev:[['observe','robot_action: Arm see_ground',3],['observe','observe_environment(near) 停止線まで 0.95 m',3]],say:'Arm カメラを下に向け、手首画像と Depth で停止線を見る。地面への投影は平面の仮定なので、Depth で確かめる。'},
  {t:'小さく近づく',sub:'相対移動 ≤1 m',p:[2.45,0],face:[4,0],fx:['lease','ground','line','band','measure:0.10'],sel:0,ev:[['robot','robot_action: 相対移動 0.85 m（成功後 near）',4]],say:'1 回 1 m 以内の相対移動。成功後の観察で残り 0.10 m。'},
  {t:'仕上げ',sub:'相対移動 0.05 m',p:[2.55,0],face:[4,0],fx:['lease','ground','line','band','measure:0.05'],sel:0,ev:[['robot','robot_action: 相対移動 0.05 m（成功後 near）',5]],say:'最後の動作の後に、手首カメラと Depth の証拠を取り直す。approach の検証にはこれが必要。'},
  {t:'検証・解放',sub:'最後の動作後の証拠',p:[2.55,0],face:[4,0],fx:['verify','line','band','measure:0.05'],ev:[['verify','task_control(finish) 停止線まで 0.05 m',6]],say:'最後の動作の後に取った手首画像と Depth の証拠で検収。制御を解放する。'}
 ];
 return [
  {t:'Trigger',sub:'Human の手動 Trigger',p:[-3.3,.4],face:[0,0],fx:['trigger','shelves'],ev:[['human','指示「棚の横にある青いケースのところへ行って」']],say:'手動 Trigger は分析の授権。「どの棚か」が曖昧で、前方からはケースが見えない。'},
  {t:'三方向を観察',sub:'front_three',p:[-1.25,.1],face:[1,0],fx:['lease','fan','shelves'],sel:2,ev:[['robot','robot_action: 接管 → 少し前進',1],['observe','observe_environment(front_three)',2]],say:'停止して制御を得た後、前左・中央・前右を順に撮影。棚は二つ。左の棚の横は柱に遮られている。'},
  {t:'視点を変える',sub:'Arm see_left',p:[-1.25,.1],face:[1,0],fx:['lease','leftlook','shelves','candidate'],sel:1,ev:[['observe','robot_action: Arm see_left',3],['observe','observe_environment(turn)',3]],say:'Arm カメラを左に向けて柱の向こうを見る。左の棚 A の横に青いケースらしい物体。右の棚 B にも青い箱がある。'},
  {t:'Human に確認',sub:'固定画像で選点',p:[-1.25,.1],face:[1,0],fx:['lease','ask','shelves','candidate'],ev:[['human','ask_human: 候補 A（推薦）/ B を固定画像で提示',4],['human','Human: A を選択']],say:'候補と推薦を一度にまとめて尋ねる。回答はそのまま運動を発しない。選ばれた点も、経路が空いている証明ではない。'},
  {t:'移動して近づく',sub:'順次 2 動作',via:[[.6,.55]],p:[1.3,-.85],face:[2.5,-1.25],fx:['lease','route3','shelves','candidate'],sel:0,ev:[['robot','robot_action: 臨時 waypoint → approach（成功後 near）',5]],say:'前提が明確な 2 つの順次動作を 1 回の robot_action で。どちらかが失敗すればそこで止まる。'},
  {t:'検証・解放',sub:'手首カメラ + Depth',p:[1.3,-.85],face:[2.5,-1.25],fx:['verify','shelves','candidate'],ev:[['verify','task_control(finish) ケースまで 0.42 m',6]],say:'最後の動作の後の手首画像と Depth で、選ばれたケースの前にいることを検証。'}
 ];
}
const EVENT_KIND={robot:['動作',C.orange],observe:['観察',C.sky],status:['状態',C.blue],human:['人',C.pink],memory:['記憶',C.purple],verify:['検証',C.mint]};
const MATRIX=[
 ['●','●','○','—','—','○'],
 ['○','○','●','○','—','○'],
 ['—','●','○','●','●','○']
];
const MATRIX_NOTE={
 '●':'主な検証目標',
 '○':'関連する追加の検証',
 '—':'主な目標ではない'
};

/* Evaluation */
const METRICS=[
 {name:'Cost',jp:'コスト',color:C.gold,items:['API 要求数','ツール呼び出し・観察の回数','Human との問答回数','tokens（API usage・Prompt Cache の効果）','総所要時間'],note:'単純なタスクで 5 要求以内は目標であり、実現済みの保証ではない。同じタスクの 2 回目の実測を予定。'},
 {name:'Success Rate',jp:'成功率',color:C.mint,items:['原目標を検証して達成した割合','未検証の「完了」宣言の件数','原因の違う条件ごとの成功','検収条件の無断の緩和（0 であるべき）'],note:'Plan 上の完了マークは成功の証明にならない。task_control の検証を基準にする。'},
 {name:'Controllability',jp:'制御可能性',color:C.purple,items:['分析と接管の分離が守られたか','停止・Human の停止への応答','予算内での終了と制御の解放','記録から判断を追跡できるか（Event # / API #）'],note:'安全系は上位推論の応答に依存させない。'}
];
const MECHANISMS=['Trigger と授権','Context の選別','証拠の時効','制御権のリース','逐次実行と動作上限','予算','統一した検収契約','身体の知識','記録と追跡'];
const COMPARATORS=[
 {name:'従来の制御',sub:'Mission · RoboSkill · Nav2 Recovery',color:C.orange,v:[1,0,1,2,2,0,1,1,1],note:'想定内では強い基準線。身体の知識はコードと手順に埋め込まれている。'},
 {name:'LLM 直接',sub:'ツールのみ・Harness 機構なし',color:C.red,v:[0,0,0,0,0,0,0,0,1],note:'判断は柔軟だが、制御の境界と検証の仕組みを持たない。'},
 {name:'汎用 Agent Harness',sub:'Codex など',color:C.blue,v:[1,2,0,0,1,2,0,0,2],note:'Codex 自身も Harness を持つ。比較ではシステムの境界を明示する。'},
 {name:'Robot Agent Harness',sub:'本研究',color:C.mint,v:[2,2,2,2,2,2,2,2,2],note:'ロボット固有の仕組みを加えた構成。どの条件で有効かを評価で確かめる。'}
];
const PROGRESS=[
 {state:'done',name:'第一段階 P0',text:'固定指示と Skill の重複、購読初期化の誤判定、古い作業状態、ROI と画像の結び付けを処理済み。'},
 {state:'done',name:'今回の汎用能力',text:'自由形式の Execution Plan の永続化、Run 目録、必要時の個別 Status、Plan と結果の検収の分離。任意の handoff・限定された順次動作・成功後の観察は維持。固定タスク SOP は書かない。'},
 {state:'done',name:'ナビゲーションの監督',text:'60 秒・150 秒の時間制限を削除。180 秒の Trigger は分析の要求であり失敗ではない。目標は自動で差し替えず、許容誤差も緩めない。'},
 {state:'next',name:'今後の最適化',text:'観察・動作の状態パッケージの統一と簡素化、精度に応じた検収証拠の選択、finish 成功後のローカル終了、複数視点の Human カード、段階に応じた履歴の削減。'},
 {state:'next',name:'効率の検証',text:'同じタスクの 2 回目の実測。成功率、要求・問い合わせ・問答の回数、tokens、総所要時間を比較する。'},
 {state:'limit',name:'現在の境界',text:'数値による検収は主に navigation / approach。approach は最後の動作後の手首 / Depth の証拠を要する。Lift / Grasp / Touch は Harness の動作として未公開。'}
];
const QUESTIONS=[
 {q:'Robot-specific Harness の新規性をどこに置くか',a:'身体・変動する環境・リアルタイム性・制御権の管理という要件を整理し、一般的な Harness と共通する部分を区別する。'},
 {q:'Smart-RoBoskill の身体理解をどう評価するか',a:'能力の適用条件と制約を使って判断できるか、固定 SOP に頼らず未経験の状況に適応できるかを評価する。'},
 {q:'System 2 の介入が有効な条件と限界は何か',a:'同じタスクで原因や初期状態を変えて比較し、成功率・コスト・制御可能性を検証する。'},
 {q:'経験をどう再利用し、下位システムの改善につなげるか',a:'記録した実行結果を分析し、再利用できる知識と設計改善の候補を取り出す。正式な Skill の自動更新とは区別する。'}
];
const DIVISION=[
 ['Understanding & Analysis','固定の役割と身体の基礎、Run 目録、現在の Execution Plan、必要時の Skill / Memory / Observation','ROS の実行前安全確認を重ねて模倣しない'],
 ['Execution','robot_action → 既存の Mission / RoboSkill / ROS。結果を返し、停止・定位・制御権などの保護を残す','動作の DONE は複合タスクの完了ではない'],
 ['Verification','task_control が原タスクの条件・実行結果・観察の証拠を照合し、検収状態を更新','Plan の完了マークは成功の証明ではない']
];
const CODE_MAP=[
 ['ライフサイクル','runtime.py · activation.py · progress_watch.py · harness.py'],
 ['モデルと Context','agent.py · context.py · execution.py · environment.py · instructions.py'],
 ['記憶','scoped_memory.py · memory.py · observation_memory.py'],
 ['ツールと感知','tools.py · toolsets/ · perception.py · captures.py · measurement_overlay.py · geometry.py · evidence_format.py'],
 ['ナビゲーション','navigation.py · goals.py'],
 ['Skill','skills.py'],
 ['人とのやり取り','human.py · notifications.py · public_events.py · traces.py'],
 ['Dashboard','src/robot_agent/web/']
];
