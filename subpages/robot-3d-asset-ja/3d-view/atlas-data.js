// Capability descriptions and research references retained from Atlas v3.
const AX=[
 {jp:'言語理解',en:'Language Understanding',short:'言語理解',dir:[-1,.32,.4],stages:['固定指令・キーワード','意味解析・パラメータ抽出','曖昧な意図・文脈理解','未知の要求の解釈'],desc:'人の指示を理解し、実行可能な目標や制約へ変換する能力。単純なコマンドから、背景知識を使った解釈へと広がる。',tech:['ルール・Embedding','SLM / LLM','Intent Routing']},
 {jp:'空間理解',en:'Spatial Intelligence',short:'空間理解',dir:[-.66,.64,-.72],stages:['座標・幾何計算','地図・空間関係','意味的な3Dシーン理解','視点変化と未観測空間の推論'],desc:'位置・方向・距離・遮蔽・到達可能性を扱う能力。物理的な環境情報と抽象的な空間推論の両方を含む。',tech:['SLAM / Geometry','Scene Graph','VLM / 3D perception']},
 {jp:'環境認識',en:'Perception',short:'環境認識',dir:[.45,.66,-.95],stages:['センサ処理','物体検出・分類','多モーダルな意味理解','不確実性・変化の認識'],desc:'センサから世界の状態を推定し、物体や状況の意味を理解する。ハードウェアと認識アルゴリズムの両方に依存する。',tech:['LiDAR / Camera','Object Detection','VLM / Sensor Fusion']},
 {jp:'動作生成',en:'Action Intelligence',short:'動作生成',dir:[1,.22,-.25],stages:['事前定義動作','軌道計画・フィードバック','状況適応型の方策','新しい動作への汎化'],desc:'目的に応じた運動や操作を生成する能力。モデルが動作を提案する場合も、安全制約とリアルタイム制御は独立して必要になる。',tech:['PID / MPC','Motion Planning','RL / VLA']},
 {jp:'学習・適応',en:'Learning & Adaptation',short:'学習・適応',dir:[.9,-.28,.75],stages:['パラメータ調整','データからの学習','経験利用・戦略更新','知識・方策の転移'],desc:'新しいデータ、経験や環境変化を利用して能力を改善する。記憶や推論手順の更新と、モデル重みの学習は区別する。',tech:['Optimization / RL','Fine-tuning','Memory / Experience']},
 {jp:'因果・論理推論',en:'Reasoning',short:'論理推論',dir:[.15,.75,1],stages:['条件分岐・ルール','論理・因果関係の分析','仮説形成・検証','開かれた問題の解決'],desc:'同じ情報からでも、分析の視点や仮説によって異なる判断を導ける。Agent Skill の価値が現れる重要な軸。',tech:['Rule-based Logic','LLM / Reasoning','Agent Skills']},
 {jp:'能動探索',en:'Active Exploration',short:'能動探索',dir:[-.68,-.28,.9],stages:['受動的な観測','探索手順の実行','不足する証拠の取得','仮説に基づく自律調査'],desc:'情報が不十分なとき、追加観測やツールの利用を判断する能力。移動・認識・推論を横断する。',tech:['Search / View Planning','ReAct','Tool-use Agents']},
 {jp:'タスク計画',en:'Task Planning',short:'タスク計画',dir:[.1,-.32,-1],stages:['固定タスク・状態機械','スキル選択','複数スキルの組合せ','動的再計画・長期目標'],desc:'目標を達成するための実行順序を構成する能力。既存スキルを安全に組み合わせることで、同じ身体でも実行可能なタスクを拡張できる。',tech:['Behavior Tree / Planner','Robot Skills','SLM / LLM Agent']}
];

const PAPERS=[
 {id:'saycan',name:'SayCan',year:'2022',axis:[7,0,5],pos:[-.30,.21,-1],r:2.03,tag:'スキル選択 × 計画',q:'言語モデルの計画を、実際にロボットが実行できるスキルにどう結びつけるか。',method:'言語モデルによるタスク関連性と、ロボット側のスキル実行可能性を組み合わせる。',note:'能力の接地（grounding）を示す代表例。スキルライブラリと実行可能性推定に依存する。',url:'https://say-can.github.io/'},
 {id:'rt2',name:'RT-2',year:'2023',axis:[2,3,0],pos:[1,.23,-.64],r:2.54,tag:'視覚理解 × 動作生成',q:'視覚言語モデルの知識をロボットの行動にどう転移するか。',method:'視覚・言語・ロボットのアクションを統合して学習する VLA アプローチ。',note:'動作生成への知識転移を扱う。対象ハードウェアや学習データの条件が重要。',url:'https://robotics-transformer2.github.io/'},
 {id:'react',name:'ReAct',year:'2022 / 2023',axis:[5,6,7],pos:[-.45,.70,1],r:2.55,tag:'推論 × 能動探索',q:'推論と行動を交互に行い、不足する情報をどう獲得するか。',method:'推論・行動・観測を反復することで、外部環境の情報を利用する。',note:'一般的な Agent 手法。実ロボットへの適用には技能、実行条件、独立した安全機構が必要。',url:'https://react-lm.github.io/'},
 {id:'cap',name:'Code as Policies',year:'2022 / 2023',axis:[0,7,3],pos:[-1,-.24,-.58],r:2.55,tag:'言語理解 × スキル組合せ',q:'言語モデルを使い、ロボット向けのプログラムや方策をどう生成するか。',method:'自然言語の指示を、認識・制御 API を呼び出すコードへ変換する。',note:'コード実行には権限・入力検証・実行環境の制約が不可欠。',url:'https://code-as-policies.github.io/'},
 {id:'inner',name:'Inner Monologue',year:'2022',axis:[2,5,7],pos:[.65,.64,.2],r:2.16,tag:'環境フィードバック × 再計画',q:'環境からのフィードバックを用いてロボットの計画をどう更新するか。',method:'実行状況や場面の情報を言語モデルへ戻し、閉ループで計画を生成する。',note:'フィードバックの質やロボットの実行能力が性能に影響する。',url:'https://innermonologue.github.io/'},
 {id:'tiny',name:'TinyAgent',year:'2024',axis:[0,7],pos:[-1,.21,.15],r:1.65,tag:'小規模モデル × 関数呼び出し',q:'エッジ環境の小規模言語モデルにツール利用をどう学習させるか。',method:'特定領域の関数呼び出し・計画に向けたデータとモデルの追加学習。',note:'実ロボット専用の研究ではないが、Robot Skill の専門的な利用を検討する際の参考となる。',url:'https://bair.berkeley.edu/blog/2024/05/29/tiny-agent/'}
];

const BODY=[
 {jp:'移動機構',en:'Locomotion',desc:'移動方式、速度、段差や地形への対応など、ロボットが到達できる物理空間を支える。',p:[-1.05,.25,.25],questions:[['移動可能な範囲は何で決まるか？','車輪・脚・駆動系・路面条件によって移動可能範囲が制約される。経路計画や制御の改善は、その潜在能力をより効果的に利用する。'],['安全に移動するには？','独立した衝突回避・非常停止、速度制限、センサと制御ループが重要。']]},
 {jp:'操作機構',en:'Manipulation',desc:'アーム、関節、エンドエフェクタが可動域、把持可能な対象、荷重を制約する。',p:[.3,1.35,.04],questions:[['物体を扱う能力はどう広がるか？','自由度、リーチ、グリッパの形状、力制御と認識・軌道生成の改善によって対象範囲が広がる。'],['知能でハードウェアの制約を超えられるか？','より良い姿勢や道具の利用は可能だが、物理的な荷重・可動域の制約そのものは残る。']]},
 {jp:'センサ',en:'Sensing',desc:'カメラ、LiDAR、IMU、力覚など、世界を観測するための物理的インターフェース。',p:[.66,.95,-.35],questions:[['観測精度と認識能力の違いは？','センサの分解能・ノイズ・設置位置は観測を制約する。センサ融合や認識アルゴリズムは観測から利用可能な情報を引き出す。'],['死角をどう扱うか？','追加センサや視点の変更により観測可能性を拡張する。']]},
 {jp:'計算基盤',en:'Compute & Power',desc:'CPU・GPU・メモリ・電源は、搭載できるモデルや処理頻度を制約する。',p:[.2,.4,.62],questions:[['小型モデルを選ぶ理由は？','オンボード推論、通信依存の低減、消費電力とメモリの抑制など。実際の性能はデバイスと実装に依存する。'],['どの処理を分離するか？','安全制御・ハードリアルタイム処理はモデルの応答から独立させる。']]},
 {jp:'構造・可搬重量',en:'Structure & Payload',desc:'重量、剛性、寸法、重心、可搬重量などが安全で実現可能な操作の範囲を決める。',p:[-.65,.4,-.45],questions:[['ハードウェアの拡充で何が変わるか？','アームの増設、グリッパ交換、機体構造の変更などは、物理的な能力の種類や範囲を変える。']]},
 {jp:'実行スキル',en:'Robot Skills',desc:'ハードウェアと制御・認識ソフトウェアを結び付け、再利用可能な実行能力としてまとめる。',p:[.8,.57,.25],questions:[['スキルの抽象化の価値は？','navigate() のような高水準インターフェースは上位 Agent の判断負担を減らし、検証可能な実行を支える。'],['Robot Skill はどう進化するか？','追加開発、反復実験、アルゴリズム最適化とフィードバックで、実行範囲や成功率を高める。']]}
];

const QUESTIONS=[
 [['固定指示をどう解釈するか？','ルールベース、Embedding、構造化出力によって意図と数値パラメータを抽出する。既知の表現に強い。',[5]],['曖昧な自然言語をどう具体化するか？','文脈・環境・技能定義を利用し、必要に応じて確認質問を行う。小型モデルでも領域特化により対応できる範囲がある。',[5,0]],['未知のタスク指示に対応できるか？','指示を目標・制約・技能の組合せへ変換する。実行可能性の確認と失敗時の再計画が必要。',[0,3,1]]],
 [['位置・方向・距離をどう扱うか？','座標系、地図、幾何計算に基づく空間関係の推定。',[]],['見えていない空間をどう推論するか？','遮蔽の可能性を考慮し、仮説を立てて追加観測を行う。',[2,4]]],
 [['センサ情報から何を理解できるか？','信号処理から物体検出、視覚言語モデルによる意味的な認識へ。',[1]],['認識結果が不十分な場合は？','不確実性を扱い、情報を追加取得する。閉ループで計画を見直す。',[4,2]]],
 [['既存の動作と新しい動作はどう異なるか？','固定動作や軌道計画から、学習した方策による状況適応へ。',[1,3]],['動作生成を安全に実行するには？','モデルの提案と、独立した制御・安全制約の検証を分離する。',[0,3]]],
 [['経験からどのように学ぶか？','失敗・成功の履歴を蓄積し、メモリ、手順、判断規則を更新する。',[]],['小型モデルを専門化できるか？','高品質な領域データによる SFT / LoRA や蒸留、ツール利用の学習を評価する。',[5]]],
 [['同じ情報からなぜ判断が変わるのか？','条件判断だけでなく、因果関係、仮説、リスクなどの観点を追加すると判断が変わり得る。Agent Skill の価値の一つ。',[2,4]],['未知の状況をどう解決するか？','複数の仮説を立て、追加情報と照合し、必要なら計画を更新する。',[2,4]]],
 [['情報不足をどう判断するか？','現状の証拠と目標の達成条件を照合して、追加観測が必要かを決める。',[2,4]],['能動的に情報を取得するには？','観測位置の変更、探索スキル、外部ツールを組み合わせる。',[2,4]]],
 [['既存の技能をどう組み合わせるか？','タスクを分解し、実行可能なスキルを選択し、前提条件と依存関係を検証する。',[0,3]],['状況が変化したらどう計画を更新するか？','実行結果を観測し、失敗原因や制約を考慮して再計画する。',[4,2]],['小モデルと大モデルをどう分担させるか？','高頻度の構造化タスクを小モデル、長期・未知の推論を大モデルに割り当て、評価により境界を決める。',[5]]]
];

// L0 is the deterministic baseline in the supplied reference. L1–L5 are
// illustrative development paths, not a universal intelligence scale.
const LEVELS = [
 [
  ['固定指令の対応','Deterministic','既知の語句を決められた操作へ対応付ける。',['Deterministic Logic','Keyword Matching','Rule-based Parsing','Pattern Matching']],
  ['自然言語の意味解析','Semantic Parsing','指示から対象・行為・引数を取り出す。',['Embedding','Semantic Matching','Semantic Parser','SLM']],
  ['実行スキルの選択','Skill Selection','意図と実行条件に合うスキルを選ぶ。',['Decision Model','Intent Routing','Rules + LLM','Affordance Check']],
  ['複数スキルの組合せ','Skill Composition','複数の要求をスキルの順序と依存関係に変換する。',['Task Planner','Behavior Tree','LLM Tool Use']],
  ['文脈に応じた計画','Adaptive Planning','状況・対話・実行結果に応じて解釈と計画を修正する。',['Context Management','Replanning','LLM / Agent']],
  ['開かれた推論と探索','Open-ended Reasoning','未知の要求を仮説・確認・探索を通して具体化する。',['Agent Skills','Active Information Gathering','Reasoning + Verification']]
 ],
 [
  ['固定座標の参照','Fixed Coordinates','既知の座標や距離を扱う。',['Coordinate Transform','Geometry']],
  ['位置と空間関係','Spatial Relations','自己と対象の位置・方向を推定する。',['Odometry','Localization','Geometric Estimation']],
  ['地図に基づく理解','Map Understanding','経路・障害物・到達可能性を扱う。',['SLAM','Costmap','Graph Search']],
  ['意味的な空間理解','Semantic Space','場所・物体・用途を結び付ける。',['Scene Graph','Semantic Mapping','VLM']],
  ['変化する環境への適応','Adaptive Spatial Planning','移動体や地図変化を踏まえて経路を更新する。',['Sensor Fusion','Dynamic Planning','Learned Prediction']],
  ['未観測空間の探索','Spatial Hypotheses','死角や未知領域について仮説を立て追加観測する。',['Belief-space Planning','Active SLAM','World Model']]
 ],
 [
  ['信号と閾値','Signal Detection','センサー値から既知条件の成立を検出する。',['Signal Processing','Threshold Logic']],
  ['特徴と対象の検出','Feature Detection','観測から特徴・対象候補を抽出する。',['Classical Vision','Detector','Feature Matching']],
  ['認識と追跡','Recognition & Tracking','対象の種類・位置・時間変化を推定する。',['Deep Learning','Object Tracking','Sensor Fusion']],
  ['場面の理解','Scene Understanding','複数の物体と状況の関係を理解する。',['VLM','Scene Graph','Multimodal Fusion']],
  ['不確実性への適応','Uncertainty-aware Perception','認識結果の信頼性を踏まえて行動を選ぶ。',['Uncertainty Estimation','Active Perception','Belief Update']],
  ['能動的な仮説検証','Evidence-seeking Perception','不足する証拠を取得し、場面の仮説を検証する。',['View Planning','Agent + Tools','Hypothesis Verification']]
 ],
 [
  ['定型動作の再生','Fixed Motion','記録した動作や一定の指令を実行する。',['State Machine','Motion Playback']],
  ['目標への追従','Feedback Control','状態を観測しながら目標軌道へ追従する。',['PID','Inverse Kinematics','Trajectory Tracking']],
  ['制約付き動作計画','Motion Planning','衝突・関節・速度制約を踏まえて動作を作る。',['Sampling-based Planning','Trajectory Optimization','MPC']],
  ['複数動作の協調','Coordinated Actions','移動・視点変更・操作を組み合わせる。',['Hierarchical Control','Skill Policies','RL / Imitation']],
  ['状況適応型の方策','Adaptive Policies','環境や対象の変化に応じて動作を修正する。',['Feedback Policy','RL','VLA']],
  ['未知条件への汎化','Action Generalization','既存の動作能力を新しい条件に適用し検証する。',['Transfer Learning','World Model','Policy + Verification']]
 ],
 [
  ['手動のパラメータ調整','Parameter Tuning','既知条件で設定値を調整する。',['Calibration','Parameter Search']],
  ['データからの学習','Learning from Data','観測例からモデルや方策を改善する。',['Supervised Learning','Imitation Learning']],
  ['経験の利用','Experience Reuse','履歴を次の判断や行動に利用する。',['Memory Retrieval','Reinforcement Learning','Case-based Reasoning']],
  ['技能・知識の転移','Knowledge Transfer','既存の経験を別のタスクへつなげる。',['Transfer Learning','Skill Library','Representation Learning']],
  ['戦略の更新','Strategy Adaptation','失敗を分析して判断手順と検証方法を変える。',['Failure Analysis','Agent Skills','Meta-learning']],
  ['継続的な改善','Continual Improvement','新しい知識と既存能力の両方を評価し維持する。',['Continual Learning','Evaluation Loop','Memory + Verification']]
 ],
 [
  ['条件分岐','Conditional Logic','既知の条件に決められた判断を対応させる。',['Boolean Logic','Rules']],
  ['関係の推論','Relational Reasoning','既知の事実間の関係を利用する。',['Constraint Solver','Symbolic Logic']],
  ['原因と制約の分析','Causal Analysis','成立条件と失敗原因を区別する。',['Causal Model','Decision Model','LLM']],
  ['複数仮説の比較','Hypothesis Comparison','代替案とその根拠を比較する。',['Search','Reasoning Model','Model-based Planning']],
  ['証拠に基づく判断更新','Evidence-based Revision','観測と反証を用いて判断を見直す。',['Verifier','Critical Thinking','Belief Update']],
  ['開かれた問題解決','Open-ended Problem Solving','未知の問題を分解し、調査と検証を繰り返す。',['Agent Skills','Tool Use','Reasoning + Search']]
 ],
 [
  ['受動的な観測','Passive Observation','与えられた情報を受け取る。',['Sensor Readout','Logging']],
  ['既定手順の探索','Scripted Search','決められた順路や条件で探索する。',['Coverage Path','State Machine']],
  ['探索候補の選択','Exploration Selection','目的に関連する観測場所やツールを選ぶ。',['Heuristic Search','Frontier Exploration','Decision Model']],
  ['情報取得の組合せ','Information Gathering','移動・視点変更・認識を組み合わせる。',['Active Perception','Hierarchical RL','Tool-use Planner']],
  ['価値に応じた探索','Adaptive Exploration','得られる情報の価値とコストを比較する。',['Information Gain','POMDP','Model-based RL']],
  ['仮説駆動の調査','Hypothesis-driven Inquiry','仮説の検証に必要な情報を自ら獲得する。',['ReAct','Agent Skills','Active Learning']]
 ],
 [
  ['固定タスクの実行','Deterministic Flow','事前に用意した流れを実行する。',['Finite State Machine','Script']],
  ['目標と条件の解析','Goal Parsing','目標・制約・終了条件を取り出す。',['Semantic Parser','Rules','SLM']],
  ['スキルの選択','Skill Selection','実行条件を満たす候補スキルを選択する。',['Behavior Tree','Symbolic Planner','LLM + Affordance']],
  ['複数スキルの構成','Skill Composition','前提条件と依存関係を満たす順序を構成する。',['HTN / PDDL','Hierarchical RL','Tool-use Agent']],
  ['動的な再計画','Adaptive Planning','状態変化や失敗に応じて計画を更新する。',['Replanning','Execution Feedback','Planner + Verifier']],
  ['長期目標と探索','Open-ended Planning','長期目標の達成に向け、探索と実行を調整する。',['Agent Harness','Memory','Reasoning + Search']]
 ]
];
const AXIS_COLORS=['#91b8ff','#70d8d1','#9bd78a','#efb879','#c4a0f7','#ee9dc1','#81c8ed','#d3d88b'];
AX.forEach((axis,i)=>{axis.color=AXIS_COLORS[i];axis.angle=-Math.PI/2+i*Math.PI/4;axis.levels=LEVELS[i]});
const ROUTES=[
 {name:'Traditional Algorithms',jp:'従来型アルゴリズム',color:'#7ce0c4',coverage:[.54,.89,.65,.91,.43,.69,.72,.84],intro:'ルール・探索・推定・最適化・制御。基礎層に限らず、複雑な計画や推論の構成要素にもなる。',branches:[
  {name:'Rules & Parsing',keywords:['Deterministic Logic','Pattern Matching','State Machine'],maps:[[0,0],[0,1],[5,0],[7,0]]},
  {name:'Search & Planning',keywords:['Graph Search','Constraint Solver','HTN / PDDL','Behavior Tree'],maps:[[1,2],[5,3],[6,2],[7,3],[7,4]]},
  {name:'Estimation & Control',keywords:['Localization','Sensor Fusion','PID / MPC','Trajectory Optimization'],maps:[[1,1],[1,4],[2,2],[3,1],[3,2]]}
 ]},
 {name:'Language Models & Agents',jp:'言語モデルと Agent',color:'#c1a1ff',coverage:[.95,.74,.79,.56,.80,.96,.90,.97],intro:'言語・視覚のモデルと、それを支える記憶・ツール・検証。能力を引き出す Harness と実行基盤を組み合わせる。',branches:[
  {name:'Semantic & Multimodal Models',keywords:['Embedding','SLM / LLM','VLM','Semantic Matching'],maps:[[0,1],[0,2],[1,3],[2,3]]},
  {name:'Tool-use & Planning',keywords:['Skill Selection','Function Calling','Context Management','Replanning'],maps:[[0,3],[0,4],[6,3],[7,2],[7,4]]},
  {name:'Reasoning & Harness',keywords:['Memory','Planner','Verifier','Agent Skills'],maps:[[0,5],[4,4],[5,4],[5,5],[6,5],[7,5]]}
 ]},
 {name:'Reinforcement Learning',jp:'強化学習 / RL',color:'#f1ba7c',coverage:[.39,.62,.55,.95,.96,.56,.86,.78],intro:'報酬と環境との相互作用を用いた方策学習。動作だけでなく、階層的なスキル選択や探索との組合せも考えられる。',branches:[
  {name:'Control & Policies',keywords:['Policy Learning','Imitation + RL','Feedback Policy'],maps:[[3,3],[3,4],[4,2]]},
  {name:'Hierarchical Skills',keywords:['Options','Skill Library','Hierarchical RL'],maps:[[3,3],[6,3],[7,3]]},
  {name:'Models & Exploration',keywords:['World Model','Model-based RL','Information Gain'],maps:[[1,5],[3,5],[4,4],[5,3],[6,4]]}
 ]}
];
const HARDWARE=[
 {name:'Mobile Base',jp:'移動ベース',cap:['移動・旋回','自身の位置を変える'],tech:['Motor Control','Odometry','State Readout'],skills:['move()','rotate()','stop()'],info:'車輪状態・移動量',note:'バッテリー・駆動回路を含む移動ベース。上位演算は外部ホストを仮定。'},
 {name:'Computer',jp:'計算基盤',cap:['計算','情報処理'],tech:['Onboard Compute','State Aggregation'],skills:['report_state()'],info:'統合された内部状態',note:'オンボード処理を追加。新しいセンサー情報や物理的な動作は、それだけでは増えない。'},
 {name:'Camera',jp:'視覚センサー',cap:['RGB 画像取得','RGB-D 深度取得'],tech:['Camera Processing','Object Detection'],skills:['observe()','recognize()','visual_search()'],info:'画像・対象候補・視覚的手掛かり',note:'認識には対応ソフトウェアと検証が必要。ここでは実装を伴う拡張を想定。'},
 {name:'LiDAR',jp:'距離センサー',cap:['距離測定','空間形状の取得'],tech:['LiDAR / Point Cloud','SLAM / Localization','Sensor Fusion','Nav2 Integration'],skills:['navigate()','approach()','map_search()'],info:'距離・地図・自己位置',note:'SLAM や Nav2 は複数の処理・層にまたがる。ここでは基盤側の実装例として表示。'},
 {name:'Robot Arm',jp:'操作機構',cap:['末端位置の制御','把持・解放'],tech:['Manipulator Control','Inverse Kinematics','Motion Planning'],skills:['reach()','grasp()','place()'],info:'関節状態・操作結果',note:'アーム・昇降・取付部品を追加。対象・可動域・荷重に応じた実行条件を検証する。'}
];
const THINKING=[
 {name:'既定の判断',tech:'Rules / Fixed flow',cap:'既知の目標と手順を選択する。'},
 {name:'スキル選択',tech:'Intent + Skill routing',cap:'目的と実行条件から技能を選ぶ。'},
 {name:'スキルの組合せ',tech:'Planner / Composition',cap:'複数の技能を順序付けて使う。'},
 {name:'適応と再計画',tech:'Context / Memory / Replanning',cap:'結果と環境変化に応じて計画を直す。'},
 {name:'推論と能動探索',tech:'Reasoning / Verifier / Agent Skills',cap:'不足する情報を取得し、仮説と計画を検証する。'}
];
const TASKS=[
 {name:'定距離の移動',hw:0,mind:0}, {name:'移動手順の組合せ',hw:0,mind:2},
 {name:'内部状態の報告',hw:1,mind:1}, {name:'移動結果を踏まえた再試行',hw:1,mind:3},
 {name:'対象の認識',hw:2,mind:1}, {name:'視点を変えて再確認',hw:2,mind:2}, {name:'曖昧な対象の探索',hw:2,mind:4},
 {name:'地図上の移動',hw:2,mind:1}, {name:'複数地点の巡回',hw:2,mind:2}, {name:'通路変化への再計画',hw:2,mind:3},
 {name:'検証済み条件で把持',hw:4,mind:1}, {name:'移動・探索・把持の協調',hw:4,mind:3}, {name:'失敗原因を調べて再試行',hw:4,mind:4}
];
const SYSTEMS=[
 {name:'System 0',title:'実時間制御と身体の基盤',color:'#efb879',role:'身体を確実に動かし、状態を取得する',desc:'モーター制御・実時間制御・センサーの基盤処理。身体の状態を取得し、上位からの指令を安全に実行する。ここでの層分けは機能上の整理であり、すべての処理が同じ周期で動くという意味ではない。',
  parts:[['chip','Motor Control','車輪・関節・昇降'],['loop','Real-time Control','周期的な制御ループ'],['sensor','Sensor Processing','LiDAR · カメラ · IMU']]},
 {name:'System 1',title:'ROS 2 · Robot Skill · Mission',color:'#8be0ce',role:'タスクを実行し、局所的に判断する',formerly:'Lower Side Agent',desc:'ROS 2 の上で、Mission がタスクを編成し、Robot Skill・Nav2・知覚・Arm の機能で実行する。前提・終了条件・状態フィードバック・安全制約を明示し、局所的な判断と標準の復旧も担う。',
  parts:[['mission','Mission','タスクの編成・依存'],['skill','Robot Skill','再利用可能な能力単位'],['nav','Nav2','移動・経路・自己位置'],['eye','知覚 · Arm','観察・認識・操作'],['ros','ROS 2','通信と実行の基盤'],['rec','標準の復旧','Recovery · 停止保護']]},
 {name:'System 2',title:'LLM + Robot Agent Harness',color:'#b6a2ff',role:'目的を理解し、推論し、高次の判断をする',formerly:'Upper Side Agent',desc:'目的を理解し、情報と S1 の能力を組み合わせて判断・計画・検証する。LLM が推論し、Harness が Context・ツール・記憶・制御権を管理する。利用できる手段は身体に依存し、活用の仕方は推論戦略によって変わる。',
  parts:[['brain','LLM','Foundation Model · 推論'],['harness','Robot Agent Harness','Context · Tool · Memory · Control'],['book','Agent Skill','能力の使い方の知識']]}
];
const ROBOT_SKILL_NOTE='Robot Skill は、再利用可能な能力単位として整理する考え方。独立した新しい層は必須ではない。Nav2 などの既存機能・制御インターフェースを活用して構成できる。';
const HARNESS=[['Context manager','観測・世界と身体の状態・進行履歴を整理'],['Tool interface','S1 スキル・探索・外部 API への入口'],['Planner','目標分解・適応計画・再計画'],['Memory','短期・長期の記憶を取得・更新'],['Verifier','各ステップと最終結果を証拠から確認']];

// Capability directions are complementary, not a ranking of technologies.
const ENVIRONMENTS=[
 {name:'Indoor',jp:'室内',color:'#7dbcc7',demand:'定位・障害物回避・家具との空間関係',context:'部屋と通路、家具の配置を手掛かりに移動する。',task:'家具を避けて対象へ近づく',s0:'屋内の距離・自己位置推定',s1:'狭い通路の Navigate / Approach',s2:'物体の位置関係と通行可能性'},
 {name:'Outdoor',jp:'屋外',color:'#81b997',demand:'広域定位・動的障害物・光や天候の変化',context:'道路・建物・歩行者の変化を継続して観測する。',task:'歩行者の変化に応じて経路を見直す',s0:'視覚・距離の変化と定位の安定性',s1:'動的対象の Track / Navigate',s2:'広域経路と移動する対象の予測'},
 {name:'Factory',jp:'工場',color:'#e9ad75',demand:'作業規則・安全制約・人や設備との協調',context:'作業区画と搬送路、設備の状態に合わせて行動する。',task:'作業区画を守り、搬送と操作を組み合わせる',s0:'作業域・機体状態の監視',s1:'搬送 / Approach / Manipulate',s2:'作業順序・区画制約・他者との協調'},
 {name:'Open Terrain',jp:'砂地・不整地',color:'#d7bc87',demand:'定位の信頼性・地形理解・運動の適応',context:'固定ランドマークが少なく、路面形状と滑りの影響を受ける。',task:'観測の確かさを確認しながら進路を選ぶ',s0:'オドメトリのずれ・地形の推定',s1:'Move / Stop と追加観測',s2:'定位の不確かさと進行・停止の判断'}
];
const TECH_RESEARCH=[
 {name:'SuperMap',url:'https://superodometry.com/supermap',note:'幾何 SLAM と開放語彙の知覚を、時間変化を扱う空間記憶・シーングラフへ接続する。',terms:['Semantic SLAM','Open-Vocabulary Perception','3D Scene Graph','Spatial Memory']},
 {name:'GR00T N1 · VLA',url:'https://arxiv.org/abs/2503.14734',note:'視覚言語の理解と、拡散モデルによる動作生成を組み合わせるロボット基盤モデル。',terms:['VLA','Robot Foundation Model','Cross-Embodiment Learning']},
 {name:'GR00T 2 · White Paper',url:'https://research.nvidia.com/labs/gear/gr00t-2/assets/gr00t2_whitepaper.pdf',project:'https://research.nvidia.com/labs/gear/gr00t-2/',note:'将来の映像とロボット動作を共同予測する World-Action Model。異なる身体への適応も扱う。',terms:['WAM','World-Action Model','Cross-Embodiment Learning']},
 {name:'World-Action Models · Survey',url:'https://arxiv.org/abs/2609.16074',note:'世界の予測と実行可能な動作の生成を結ぶ WAM を整理し、World Model や VLA との関係を議論する。',terms:['World Model','WAM','VLA']}
];
const PERCEPTION_DIRECTIONS=[
 ['Geometric Perception','幾何感知',['Odometry','SLAM','Localization'],'位置と形状を推定する。'],
 ['Semantic Perception','意味を伴う知覚',['YOLO','Segmentation','Object Tracking'],'対象の種類や動きを捉える。'],
 ['Open-World Understanding','開かれた環境の理解',['CLIP','VLM','Semantic SLAM','3D Scene Graph'],'未知の語彙や物体同士の関係を扱う。'],
 ['Spatial & Contextual Reasoning','空間・文脈の推論',['Spatial Intelligence','LLM','Agent'],'空間関係と文脈から判断する。'],
 ['Predictive Understanding','予測的な環境理解',['World Model','World-Action Model'],'今後の状態変化と行動の結果を予測する。']
];
const MIND_BRANCHES=[
 {name:'Localization & Spatial Understanding',jp:'定位・空間理解',color:'#8fbddf',hw:0,requirements:'移動ベース。環境の地図・意味理解には Camera / LiDAR。',
 caps:['自身の移動量を推定','幾何地図と自己位置','地図と対象の関係を理解','意味と時間変化を記憶','未知空間の探索・空間推論'],
 tech:[['Odometry'],['Localization','SLAM','Sensor Fusion'],['Semantic SLAM','3D Scene Graph'],['Dynamic SLAM','Spatial Memory'],['Spatial Intelligence','Open-Vocabulary Semantic Mapping']],
 extra:['Scan Matching','ICP / GICP / NDT','Visual SLAM','LiDAR SLAM','Occupancy Grid Map','3D Semantic Mapping'],refs:[0]},
 {name:'Visual & Environmental Understanding',jp:'視覚・環境理解',color:'#81cfbb',hw:2,requirements:'RGB-D Camera。画像と深度を取得できること。',
 caps:['画像・深度の処理','固定クラスの認識・追跡','開放語彙による対象の認識','物体関係・用途の理解','環境変化と行動結果の予測'],
 tech:[['Image Processing','Depth Estimation'],['YOLO','Object Tracking','Semantic Segmentation'],['CLIP','Grounding DINO','Open-Vocabulary Perception'],['VLM','3D Scene Graph','Affordance Learning'],['World Model','World-Action Model']],
 extra:['Computer Vision','Feature Extraction','CNN','Object Detection','Vision Transformer (ViT)','Segment Anything Model (SAM)','Open-Vocabulary Detection','Vision Foundation Model','Multimodal Perception'],refs:[0,2,3]},
 {name:'Rule & Context Understanding',jp:'規則・文脈理解',color:'#b9a3ee',hw:0,requirements:'既定規則はベース制御で実行。上位推論は Computer または外部ホストを想定。',
 caps:['固定規則を実行','条件と制約を判定','自然言語の規則を理解','文脈・暗黙の制約を推論','環境変化に応じて規則の適用を見直す'],
 tech:[['Rule-based System','FSM'],['Behavior Tree','Semantic Matching'],['LLM','Embedding'],['LLM','Context / Memory'],['AI Agent','Adaptive Reasoning']],extra:['Decision Model','Common-sense Reasoning'],refs:[]},
 {name:'Task Planning & Decision Making',jp:'計画・意思決定',color:'#e0bd81',hw:0,requirements:'利用できる身体・観測・登録スキルの範囲内で計画する。',
 caps:['固定フローで実行','条件に応じて技能を選択','複数ステップを計画','実行結果を受けて再計画','能動的な情報収集・長期の適応判断'],
 tech:[['FSM','Heuristic Planning'],['Behavior Tree','Task Planning'],['PDDL','TAMP','LLM-based Planning'],['Tool Use','Reinforcement Learning'],['Agentic Planning','Generalist Robot Agent']],extra:['AI Agent','Decision Model'],refs:[1,2]},
 {name:'Action & Skill Utilization',jp:'動作・技能活用',color:'#e49e92',hw:0,requirements:'Base の移動。把持・配置には Robot Arm / Gripper。視覚方策には Camera。',
 caps:['固定動作を実行','パラメータ化した技能を呼ぶ','複数の技能を組み合わせる','観測に応じて動作を調整','新しい課題への方策・技能の汎化'],
 tech:[['PID Control','Kinematics'],['Motion Planning','Inverse Kinematics'],['Skill Composition','Trajectory Optimization'],['MPC','Visuomotor Policy','Diffusion Policy'],['VLA','Generalist Robot Policy','WAM']],extra:['Imitation Learning (IL)','Behavior Cloning (BC)','Reinforcement Learning (RL)','Robot Foundation Model','Cross-Embodiment Learning','Continual Learning'],refs:[1,2,3]}
];
const FRONTIER_TERMS=['Multimodal Foundation Model','Robot Foundation Model','VLA','World Model','WAM','Physical AI','Embodied AI','Spatial Intelligence','Cross-Embodiment Learning','Continual Learning','Generalist Robot Agent'];
const SKILL_REQUIREMENTS=[['Move',0,0],['Rotate',0,0],['Stop',0,0],['Report State',1,0],['Observe',2,0],['Detect',2,1],['Track',2,1],['Navigate',2,1],['Approach',2,2],['Search',2,3],['Reach',4,0],['Grasp',4,1],['Place',4,2],['Manipulate',4,3]];
const TECH_GLOSSARY=[
 ['Semantic SLAM','意味を付与した地図と自己位置推定。幾何と対象の意味を接続する。'],
 ['Open-Vocabulary Perception','固定された認識クラスを越え、言語で指定した対象を捉える。'],
 ['3D Scene Graph','物体・位置・相互関係を三次元のグラフで表す。'],
 ['Affordance Learning','対象に対して可能な使い方・働きかけを学ぶ。'],
 ['Spatial Intelligence','三次元の位置・形状・関係を理解し、空間内で判断する能力方向。'],
 ['VLM','Vision-Language Model。視覚情報と言語の理解を結ぶ。'],
 ['VLA','Vision-Language-Action Model。視覚・言語から動作生成につなぐ。'],
 ['World Model','環境の状態や、その将来の変化をモデル化する。'],
 ['WAM','World-Action Model。将来の世界予測と実行可能な動作生成を結び付ける。'],
 ['Robot Foundation Model','多様なロボット課題に適応するための共通モデル基盤。'],
 ['Cross-Embodiment Learning','異なるロボットの身体をまたいで知識や技能を学習・転用する。']
];
