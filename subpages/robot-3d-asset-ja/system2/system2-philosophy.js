/* Architecture › 02 Design Philosophy (HOW) — first draft, to be extended.
   Sources: referece/02-system-architecture/how-to/ (Design Philosophy.md, gap-between-plan&do.md, gap-between-think&do.md,
   image-2 / image-4 from the monthly meeting slides).

   modules[id]   — one entry per block in the architecture diagram:
                   pos  : Positioning｜位置づけと期待   (why the module exists, what we expect from it)
                   tech : Design & Technology｜設計と技術 (design ideas and the mechanisms that realise them)
                   key / hyp / note / ov are optional.
   overall[]     — viewpoints that span several modules. Add a new object to add a new block;
                   the page needs no other change. Each follows Problem / Example → Why it Matters →
                   Core Design Philosophy → Design & Implementation. */
const DESIGN_PHILOSOPHY = {
 modules: {
  llm: {
   pos: '推論の主体であって、ロボットを直接動かす主体ではない。期待するのは、状況の理解・原因の推論・既存能力の選択と組み合わせ。',
   tech: ['Harness が組み立てた Context だけを見る。状態は持たず、連続性は Memory と Plan で戻す',
    '出力は Text・構造化出力・Tool Call。実行は必ず Harness が検証してから行う',
    '実時間性が要る判断と安全の責任は担わない（Think と Do の分離）',
    'モデルは差し替え可能にし、ロボットの知識と制約は Harness 側に持たせる'],
   key: '知能は判断に、責任は仕組みに。', ov: ['think-do']
  },
  human: {
   pos: 'タスクの意図の源であり、最終的な制御権を持つ。期待するのは、最小の手間で意図と許可を正確に伝えられること。',
   tech: ['推薦も沈黙も許可ではない。許可は明示的に取る',
    '画像・選択肢・選点で、関連する質問をまとめて一度に確認する',
    'Stop は最優先で、自動では再開しない',
    'UI と API / CLI はバックエンドの能力と状態を共有し、ID・権限・操作記録を統一する'],
   key: 'Agent には明確な操作チャネルを、人には制御権を。'
  },
  tools: {
   pos: 'Agent がロボットに触れる唯一の窓口。期待するのは、少ない呼び出しで情報を正確に取り、ソフトウェアを信頼して操作できること。',
   tech: ['明確な意味を持つ集約入口（10 の入口）で、インターフェースの負担を減らす',
    '読み取りと変更を分離し、使用権限は人が管理する',
    'コマンド・パラメータ・前提条件・戻り値を明確にし、情報にはタイムスタンプ・単位・座標系・エラーを付ける',
    '明確なツールを優先し、汎用ターミナルは必要なときだけ（ホワイトリスト）',
    'タイムアウト・予算・キャンセル・引き継ぎを設定し、権限を超える操作には確認を求める'],
   key: '提供するのは State であって、Act ではない。',
   hyp: ['情報を正確に取得し、ソフトウェアを信頼性高く操作できるか？', 'やり取りのコストと誤った呼び出しを減らせるか？']
  },
  context: {
   pos: '判断の質は Context の質で決まる。期待するのは、古い証拠で判断させず、必要な情報だけを確実に渡すこと。',
   tech: ['期限切れの状態を更新し、条件に応じて関連する経験を検索する',
    '元の証拠・候補となる解釈・検証済みの知識を区別して渡す',
    '固定前置部 → タスク入力 → 履歴 → 最新状態の固定順。Prompt Cache が効きやすい',
    '履歴の選別はコードが確定的に行い、要約のためにモデルを呼ばない'],
   hyp: ['繰り返す失敗を減らし、新しいタスクへ移転できるか？', '継続的な維持が、かえって性能の劣化を招く可能性はないか？'], ov: ['plan-exec']
  },
  memory: {
   pos: '何度もの介入をまたいで、判断の連続性を保つ。期待するのは、経験を次の判断に生かしつつ、古い結論と新しい観測を取り違えないこと。',
   tech: ['Run / Execution / Attempt の階層で記憶の範囲を明確にする',
    '全会話は再生せず、Plan・要約・証拠の目録で引き継ぐ',
    '長期知識は明示的に保存・検索し、未審査の経験として扱う',
    '正式な Skill は自動で書き換えない。経験から改善へは人の審査を挟む'],
   hyp: ['繰り返す失敗を減らし、新しいタスクへ移転できるか？', '継続的な維持が、かえって性能の劣化を招く可能性はないか？']
  },
  goal: {
   pos: '「完了した」と言えることと、本当に完了したことを分ける。期待するのは、上位の計画が求める条件と、下位の実行の判定を一致させること。',
   tech: ['task_control で検収契約を定義する。条件の変更には Human の明示的な承認が要る',
    'finish は新しい状態・静止・登録済みの証拠で照合する',
    '下位（Nav2 など）の到着判定を、そのまま上位の完了とみなさない',
    '新しい動作は、以前の検証を無効にする'],
   key: '子動作の完了は、タスクの完了ではない。', ov: ['plan-exec']
  },
  instructions: {
   pos: 'Agent が毎回立ち返る前提 ── 身元・職責・身体・環境。期待するのは、判断を安定させ、身体と責任の境界を理解させること。',
   tech: ['SOUL.md：System 2 の職責・位置づけ・責任の境界',
    'AGENTS.md：分析・証拠集め・やり取り・実行の共通原則。タスク別の SOP は書かない',
    'BODY.md：身体能力・運動の制限・安全機構・物理的制約の要約（常駐・簡潔）',
    'ENVIRONMENT.md：運用環境と、センサー解釈の限界'],
   exTitle: '例：AGENTS.md ── 規則を積み上げた版と、原則だけの版',
   ex: `<div class="agx">
    <section class="bad"><small>✕ AGENTS-bad.md · 約 11,000 字 · 30 項目</small><b>状況ごとの規則・例外・禁止事項を積み上げた</b>
     <pre>あなたはロボットの System 2。System 1 が処理できない問題を必要に応じて解決する…
- 作業の提出と運動の制御権の取得は異なる。MANUAL でも delegate できる…
- 脱出と情報不足：目標の方位と到着時の yaw を分けて…
- 目的のある待機：defer では何を待つかを説明し…
- 精度は計画の一部：中間の到着基準と最終の要求を区別…
<i>… ほか 25 項目（Navigation / Perception の分析視点、身体と三次元空間、検収 …）</i></pre>
     <ul><li>規則どうしが重なり、どれを優先するかの判断が Agent に残る</li><li>「安全の根拠がない」「観察が不十分」など、<b>作業を止める理由</b>が随所にある</li></ul></section>
    <section class="good"><small>○ AGENTS.md · 約 1,400 字 · 5 項目</small><b>役割と原則だけを短く書いた</b>
     <pre>あなたはロボットの頭脳：身体の既存能力を使って問題を解く。System 1 が継続的な実行と安全確認を担う。
- 原目標を理解して保持する。重要な曖昧さは先に自分で調べ、必要なら Human にまとめて確認
- タスク・身体・環境から能力を選ぶ。視野が足りなければ、根拠のある段階的な動作を先に行い、観察して判断
- 既知の手順は System 1 に任せ、新しい判断や異常のときだけ介入
- 安全保護は保つ。実際の障害・計画の余裕・未知を区別し、制限は原因を調べて代替案を探す
- 簡潔な Plan で記録し、未完了と不確かさは正直に報告
<i>具体的なインターフェースと能力の境界は、ツール定義と必要時に読む Skill が提供する。</i></pre>
     <ul><li>最初の一文が「問題を解く」という目的を示す</li><li>詳細は Tool と Skill に移し、ここには判断の拠り所だけを置く</li></ul></section>
   </div>
   <div class="agobs"><small>観察された問題</small><p>bad 版では、Agent が規則を根拠に「これ以上は進められない」と判断し、<b>タスクを実行しないまま終了する（逃避）</b>ことがあった。停止線・棚の前での停止タスクで顕著だった。</p><p class="fix">設計の方針：Instructions は「何をする主体か」と判断の原則だけ。手順・数値・インターフェースの詳細は Tool 定義と Skill に置き、規則を増やして行動を縛らない。</p></div>`,
   note: '原則は短く保ち、詳細は Skill と仕様へ。Instructions は毎回送られるため、長さはそのまま毎回の token にもなる。', ov: ['think-do']
  },
  skill: {
   pos: '「知っている」ことは、自動的に正しく使えることを意味しない。能力の境界・使い方・前提条件と Hint を渡し、無駄な試行と token を減らす。',
   tech: ['完全な行動列は書かない。汎用的な身体知識・適用条件・確認方法を渡し、意思決定は Agent がタスクの中で生成する',
    'Smart → Smarter → Extendable の 3 段階で、身体の理解を定義する',
    '名称・簡介 → 本文 → 参照ファイルの段階的な読み込みで Context を抑える',
    '知識を 3 層に分ける：BODY.md（常駐）／ Smart Robot Skill（必要時）／ Capability Specification（照会）'],
   key: '学習するのは経験であって、方策そのものではない。',
   hyp: ['完了できることは示せても、理由の説明も明確と言えるか？', '身体に関する知識によって、無駄な試行と token を減らせるか？'], ov: ['plan-exec']
  },
  maps: {
   pos: '場所の意味を補う、人手の背景情報。期待するのは、区域の意味を伝えつつ、観測の代わりにはしないこと。',
   tech: ['地図 ID が一致したときだけ読み込む',
    '背景を、実時間の障害物情報や許可として扱わない',
    '能力どうしの空間関係は Spatial Capability Map として整理する（Pose ごとのカメラ高さ・観察範囲・死角・Lift の影響）'],
   exTitle: '例：理解したつもりで、理解していない ── 棚の位置関係',
   ex: () => {
    // shelves numbered without spatial order; the agent knows IDs and contents, not where they are
    const P = {'01':[34,18], '02':[114,62], '03':[74,18], '04':[34,62], '05':[114,18], '06':[74,62]}, H = [8,40];
    const route = (ord, cls) => { const pts = [H, ...ord.map(k => P[k])]; let len = 0; pts.slice(1).forEach((p, i) => { len += Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]); });
     return {len, svg: `<svg viewBox="0 0 140 80" aria-hidden="true"><path d="M${pts.map(p => p.join(',')).join(' L')}" class="${cls}"/>${Object.entries(P).map(([k, [x, y]]) => `<rect x="${x - 14}" y="${y - 6}" width="28" height="12" rx="2" class="sh"/><text x="${x}" y="${y + 3}">${k}</text>`).join('')}<circle cx="${H[0]}" cy="${H[1]}" r="4" class="hm"/></svg>`}; };
    const R = [['Plan A · 01 → 06', ['01','02','03','04','05','06'], 'bad'], ['Plan B · 06 → 01', ['06','05','04','03','02','01'], 'bad'], ['Plan C · ランダム', ['03','06','01','05','04','02'], 'bad'], ['位置関係が分かれば', ['01','03','05','02','06','04'], 'good']].map(([t, o, c]) => ({t, o, c, ...route(o, c)}));
    const best = Math.min(...R.map(r => r.len));
    return `<div class="mapx"><div class="mx-k"><div><small>Agent が分かっていること</small><code>Segmentation の登録 ID → shelf_01: 段ボール · shelf_02: パレット · … · shelf_06: 空</code><span>棚の番号と中身は答えられる ──「棚は理解した」と思える</span></div><div class="no"><small>分かっていないこと</small><span>棚どうしの位置関係・並び・通路・どこから見えるか</span></div></div>
     <div class="mx-r">${R.map(r => `<figure class="${r.c}">${r.svg}<figcaption><b>${r.t}</b><span>移動 ×${(r.len / best).toFixed(1)}</span></figcaption></figure>`).join('')}</div>
     <p>巡回タスクの Plan が、実行のたびに 01→06・06→01・ランダムな順序になる。どれも「全部の棚を見る」は満たすので誤りとは気づきにくいが、移動距離と時間が大きく変わり、再現性もない。</p>
     <p class="fix">設計の方針：ID の目録（何があるか）と空間関係（どこにあり、どう回るか）を分けて渡す。maps/&lt;map-id&gt;.md に区域の並び・通路・推奨の巡回順を人手で書く。ただし背景は観測の代わりにしない。</p></div>`;
   },
   ov: ['plan-exec']
  },
  control: {
   pos: 'Think と Do の境界を管理する確定的な仕組み。期待するのは、必要なときだけ System 2 を起こし、それ以外は System 1 に任せること。',
   tech: ['底層が必要な保護動作を終えてから、上位の分析を Trigger する（先に保護、後で分析）',
    '分析は読み取りのみ。調整が要るときだけ制御を取得する（take_control）',
    'delegate で連続動作を System 1 に委託し、正常に進む間はモデルを呼ばない',
    '制御権の切り替え・安全状態の確認・運動再開の条件を明確にする'],
   key: 'Safety First → Reasoning → Recovery', ov: ['think-do']
  },
  robotsw: {
   pos: 'System 1 ── 知覚・運動の実行・状態判断を 100 ms 級で担う「神経系」。期待するのは、System 2 が止まっても安全に動き続け、確立した能力をそのまま提供すること。',
   tech: ['実行の前提と安全の制限は下位が判断し、LLM の判断では上書きできない',
    '突発時はタスクを中断し、状態を上位に報告する',
    '失敗・低進展・完了で System 2 を再び起こす',
    'パラメータを Fixed ／ 要承認 ／ タスク級 ／ 実測特性に分け、Agent が触れられる範囲を明示する'],
   ov: ['think-do', 'plan-exec']
  },
  hardware: {
   pos: 'System 0 ── 実時間制御と安全保護（ms 級）を担う「反射」。期待するのは、上位がどうであれ、保護が独立して働くこと。',
   tech: ['安全機構は LLM から独立して動き、上位から迂回できない',
    'System 2 が起動していなくても、API が失敗しても、基礎の安全は働く',
    'センサーとソフトウェアの依存関係（例：Navigation が使う Depth カメラ）を BODY と仕様に記す'],
   ov: ['think-do']
  }
 },

 overall: [
  {id: 'plan-exec', n: '01', t: 'Gap between Plan and Execution', jp: '計画と実行のギャップ', c: '#e4c88e',
   sum: 'タスクの計画と、ロボットが実際に実行できることの差。',
   mods: ['goal', 'skill', 'context', 'robotsw'],
   problem: `<div class="gap2"><div><small>High-level Plan</small><span>User の要求から Goal の判定条件を設定</span><b>0.5 m <i>/</i> 15°</b></div><em>≠</em><div><small>Navigation System</small><span>下位の Goal 判定ロジック</span><b>0.25 m <i>/</i> 25°</b></div></div>
    <p class="gapx"><b>判定条件の不一致</b>により、タスクが期待どおりに実行されない。距離は下位の方が厳しく、角度は下位の方が緩い ── Navigation が「到着」と報告しても、上位が求める 15° を満たしているとは限らない。</p>`,
   why: `<p>問題は User Command の理解ではなく、<b>Agent のタスク理解と、ロボットの実際の実行能力の間の Gap</b>。ソースコードを毎回読ませれば情報は得られるが、効率が低く、能力の理解も毎回一貫しない。</p>
    <p class="pull">General-purpose LLM に推論能力が足りないのではない。この一台のロボットを、十分に理解していない。</p>`,
   core: `<p><b>Robot Capability Specification</b> ── ロボットが何をでき、どう実行され、どんな制限があり、どのパラメータを調整でき、いつ別の能力を選ぶべきかを定義する。</p>
    <div class="tri"><div><small>ソースコード</small><b>どう実装したか</b></div><div><small>Capability Specification</small><b>何ができ、どう使い、境界はどこか</b></div><div><small>Smart Robot Skill</small><b>どう賢く使うか</b></div></div>`,
   impl: `<div class="lv3"><div><i>L1</i><b>BODY.md</b><span>常駐 · 簡潔 — 基本構成・主な能力・重要な制限</span></div><div><i>L2</i><b>Smart Robot Skill</b><span>必要時に読み込む — 能力の選び方・適用条件・境界・組み合わせ</span></div><div><i>L3</i><b>Capability Specification</b><span>照会 — 詳細パラメータ・設定パス・インターフェース・実測精度・安全機構</span></div></div>
    <h6>パラメータの権限分類</h6><div class="perm"><span><b>Fixed</b>Agent は変更不可（ハードウェア限界・安全保護）</span><span><b>Permission-required</b>Human / 開発者の承認が必要</span><span><b>Task-level</b>許可範囲内でタスクに応じて設定（目標位置・向き・検収条件）</span><span><b>Measured</b>設定では変わらない実測特性（定位精度・最小有効移動量）</span></div>
    <h6>Robot Skill ごとに整理する項目</h6><p class="fields">Capability · Interface · Parameters · Default Values · Adjustable Range · Configuration · Preconditions · Execution Mechanism · Completion Criteria · Safety &amp; Constraints · Failure &amp; Trigger · Accuracy · Smart Use · Limitations</p>
    <p class="xnote">特に Parameters・Accuracy・Completion Criteria・Failure &amp; Trigger を優先。Navigation から始め、Perception・Arm &amp; Lift へ。能力どうしの空間関係は Spatial Capability Map として整理する。</p>`
  },
  {id: 'think-do', n: '02', t: 'Gap between Think and Do', jp: '思考と行動のギャップ', c: '#f3a6c8',
   sum: 'Agent の理解・判断と、Robot の実際の行動の差。時間尺度・職責・能力と責任の境界。',
   mods: ['control', 'robotsw', 'hardware', 'llm', 'instructions'],
   problem: `<div class="reflex"><div><small>Human</small><b>保護性の反射が先</b><span>危険に触れると、まず反射で身を守り、そのあと認知と判断が続く。</span></div><div><small>Robot</small><b>底層が先に止まる</b><span>Navigation 中に人が突然現れたら、底層がまず保護停止し、上層がその後の行動を分析する。</span></div></div>
    <div class="seq2"><div class="bad"><small>誤った設計</small><span>突発的な障害物</span><span class="s2">System 2 が分析</span><span>停止すべきか判断</span><span class="x">停止を実行</span><em>安全がモデルの推論速度に依存</em></div><div class="good"><small>正しい設計</small><span>突発的な障害物</span><span class="s1">底層が即時に保護停止</span><span>Trigger System 2</span><span class="s2">分析と再計画</span><em>安全はモデルの推論から独立</em></div></div>
    <p class="gapx center"><b>Safety First → Reasoning → Recovery</b></p>`,
   why: `<table class="scale"><thead><tr><th></th><th>System 0</th><th>System 1</th><th>System 2</th></tr></thead><tbody>
    <tr><th>類比</th><td>反射と基礎の運動制御</td><td>神経系の速い処理</td><td>脳の高次認知</td></tr>
    <tr><th>応答の尺度</th><td>ms 級</td><td>100 ms 級</td><td>秒〜分</td></tr>
    <tr><th>主な職責</th><td>実時間制御・安全保護</td><td>知覚・運動の実行・状態判断</td><td>理解・分析・計画・決定</td></tr>
    <tr><th>実行の方式</th><td>確定的な制御機構</td><td>アルゴリズムと Robot Skill</td><td>LLM ＋ Harness</td></tr>
    <tr><th>突発時</th><td>即時に保護</td><td>タスクを中断し状態を報告</td><td>原因を分析し対策を立てる</td></tr></tbody></table>
    <p class="xnote">応答時間はアーキテクチャ上の参考尺度で、厳密な境界ではない。System 2 が起動していなくても、API が失敗しても、モデルが誤っても、基礎の安全機構は働く必要がある。</p>`,
   core: `<p class="pull">Body-aware Hierarchical Intelligence ── 身体の理解に基づく階層的な知能</p>
    <p>大規模モデルにロボットの知覚・判断・制御のすべてを担わせるのではない。高次の知能を、運動能力・実時間の応答・安全制約をすでに備えた身体の上に築く。System 2 は身体能力とその境界を理解したうえで、目標の理解・計画・異常の分析・戦略の調整を担い、System 0・1 が実時間の制御・速い環境応答・必要な安全保護を担う。</p>
    <p class="quote">知能は下位層へ浸透し続けても、実時間性の要求と安全の責任は消えない。<br>Robot Harness の価値は、脳で神経系全体を置き換えることではなく、脳が身体を理解し、調整し、適切に使う仕組みをつくること。</p>`,
   impl: `<div class="integ"><div><small>AI に自分の身体を理解させる</small><span><b>SOUL.md</b>System 2 の職責・位置づけ・責任の境界</span><span><b>BODY.md</b>身体能力・運動の制限・安全機構・物理的制約</span><span><b>Smart Robot Skill</b>能力の適用条件・限界・組み合わせ方</span><span><b>Tools</b>上位が実行できる操作とパラメータ範囲を制限</span></div>
    <div><small>AI が誤っても、安全の境界を保つ</small><span><b>Trigger Mechanism</b>底層が保護動作を終えてから上位の分析を起こす</span><span><b>Control Management</b>制御権の切り替え・安全状態の確認・再開の条件</span><span><b>Context Management</b>停止理由・現在の状態・元の目標・関連する証拠</span><span><b>Safety Mechanism</b>LLM から独立して動き、上位から迂回できない</span></div></div>
    <p class="xnote">Prompt に書くだけでなく、認知のルール（文書）と確定的な実行の仕組み（コード）の両方に組み込む。</p>`
  }
 ]
};

/* ---------- Keywords and examples from the development log ----------
   Sources: how-to/開発履歴/1217.md (code review: cache, schema, budgets, state) and
            how-to/開発履歴/2026-12-15-room-inspection.md (room inspection iterations).
   terms[] : {k: keyword, d: one-line summary, ex?: {t: title, html: detail shown in a floating window}}
   A term without ex is a main idea; add ex later to make it clickable. */
const DP_BAR = (rows, max, unit = '') => rows.map(([n, v, lo]) => `<div class="bar"><span>${n}</span><i class="${lo ? 'lo' : ''}" style="width:${(v / max * 100).toFixed(1)}%"></i><b>${v}${unit}</b></div>`).join('');
const DP_TERMS = {
 llm: [
  {k:'モデル非依存', d:'モデルは差し替えられる部品。ロボットの知識・制約・検証は Harness 側に持たせる。'},
  {k:'行動の回帰評価', d:'同じ指令でも 4 回で引き渡す実行と、45 回で取り消される実行がある。モデルの振る舞いは、要求回数・token・キャッシュ命中率・ツール呼び出し・結果で測る。',
   ex:{t:'同じ指令、まったく違う実行', html:`<p>指令「stop at line front 06 shelf」を繰り返し実行したときの記録。</p>
    <table><tr><th>実行</th><th>API 要求</th><th>observe_environment</th><th>結果</th></tr><tr><td>短い実行</td><td>4</td><td>—</td><td>System 1 へ引き渡し</td></tr><tr><td>長い実行</td><td>45</td><td>19 回</td><td>CANCELLED</td></tr></table>
    <h6>評価の仕組み</h6><ul><li><code>events.jsonl</code> から要求回数・入力 token・キャッシュ命中率・呼んだツール・最終状態を抽出し、実行ごとの報告を作る</li><li>3〜5 の場面を基準として固定し、Prompt・schema・圧縮方針を変えるたびに同じ指標で比べる</li><li>usage は文字列ではなく構造化した欄（<code>model_dump()</code>）で保存し、集計できるようにする</li></ul>
    <p class="src">出典：開発履歴 1217 · 7–8</p>`}},
  {k:'公開する推論だけを残す', d:'Plan に残すのは、公開できる理解・発見・進捗・次の一手。私的な推論の出力は求めない。'}
 ],
 human: [
  {k:'Ask は必要なときだけ', d:'ツールで解消できる疑問は自分で調べる。重要な意図・証拠・権限が欠けたときだけ、候補をまとめて一度に尋ねる。'},
  {k:'状態の名前を正しく', d:'未完了をすべて NEEDS_HUMAN と記録していた。INCOMPLETE・ERROR・本当の人とのやり取りを区別する。',
   ex:{t:'人に尋ねていないのに「人が必要」', html:`<p>第 4 回の巡回：19 回の要求、約 10 m 自律で移動したあと定位の保護で停止。03–04 区域を撮影して、未検査の範囲を報告して終了した。<b>ask_human は一度も呼ばれていない</b>のに、旧い仕組みは NEEDS_HUMAN と記録した。</p>
    <table><tr><th>状態</th><th>意味</th></tr><tr><td>INCOMPLETE</td><td>予算切れ・未検証・一部だけ完了。部分的な結果は保持</td></tr><tr><td>ERROR</td><td>実装や実行時の異常</td></tr><tr><td>NEEDS_HUMAN</td><td>実際に人への質問・承認を待っているときだけ</td></tr></table><p class="src">出典：room-inspection 2026-12-15</p>`}},
  {k:'介入の出所を記録', d:'内部の接管を「ユーザーが取り消した」と誤って報告していた。取り消しの記録に出所を持たせる。',
   ex:{t:'INTERRUPTED_FOR_SYSTEM2', html:`<div class="two"><div class="box bad"><b>修正前</b><p>System 2 が元の作業を接管して System 1 の worker を止めると、Human が何もしていないのに「用户取消」と表示された。</p></div><div class="box good"><b>修正後</b><p>取り消しに出所を付ける。内部の引き継ぎは <code>INTERRUPTED_FOR_SYSTEM2</code> とし、未完了の作業を保持する。Human Stop は引き続き最優先。</p></div></div><p class="src">出典：room-inspection · 叉車と人員の巡回</p>`}},
  {k:'開発者の介入を明記', d:'再起動・代わりに回答・AUTO への切り替えなどを記録し、「無介入の成功」と区別する。',
   ex:{t:'これは「有開発者干预的联调」', html:`<p>晩の実測では、System 2 が自ら区域を選び、System 1 が 05–06・03–04・01–02 の三区域で各 6 枚を撮影した。ただし次の介入があった。</p><ul><li>AUTO への切り替え</li><li>修正を読み込むための System 2 の再起動・再有効化・手動の起動</li><li>モデルが示した選択肢への一度の代理回答</li><li>ROS ナビゲーションと Agent グループの再起動</li></ul><p>巡回のルートや物体の数は一度も与えていない。それでも、この結果は<b>一回の無介入の成功としては数えない</b>。</p><p class="src">出典：room-inspection · 晩の実測</p>`}}
 ],
 tools: [
  {k:'Tool Schema の肥大', d:'ツール登録表が約 47k 字、固定の指示は約 1.9k 字。行動の規範の多くがツールの説明に書かれていた。',
   ex:{t:'規範はどこに書かれていたか', html:`${DP_BAR([['robot_action',14.8,1],['observe_env.',8.5,1],['task_control',7.9,1],['memory',6.2,1],['ask_human',6.2,1],['SOUL+AGENTS+BODY+ENV',1.9]], 14.8, 'k')}
    <p>毎回の要求に全文が入り、同じ規則が説明文・エラー文・Skill に重複して直しにくい。</p><h6>方針</h6><ul><li>ツールの説明は接口だけ：各引数の意味・単位・範囲</li><li>「いつ使い、いつ使わないか」は Skill の参照ファイルに移し、必要時に読む</li></ul><p class="src">出典：開発履歴 1217 · 2</p>`}},
  {k:'Discriminated Union', d:'Action / Task を kind / operation で分け、各動作に必要な欄だけを見せる。欠けた引数は schema の段階で拒否する。',
   ex:{t:'kind ごとに欄を分ける', html:`<div class="two"><div class="box bad"><b>一つの Action にすべての欄</b><p><code>kind</code> と多数の任意欄。欠けていると実行時に <code>'Missing parameters for ' + kind</code> で失敗し、モデルが推測で再試行する。</p></div><div class="box good"><b>kind で区別する union</b><p><code>Field(discriminator="kind")</code>。navigate なら目標 ID、rotate なら角度だけ。schema が小さくなり、誤った引数は呼び出す前に拒否される。</p></div></div><p class="src">出典：開発履歴 1217 · 2</p>`}},
  {k:'既存のツールを拡張する', d:'新しいツールを増やさず、既存のツールに引数を足す。例：カメラの高さを開放し、9 つの視角の組み合わせに。',
   ex:{t:'高さ × 方向 = 9 視角', html:`<p>Harness が既存のカメラ高さを開放していなかったため、モデルが upper 視角を選んだ実際の呼び出しで解析の欠けが見つかった。</p><table><tr><th></th><th>left</th><th>center</th><th>right</th></tr><tr><td>upper</td><td>upper_left</td><td>upper_center</td><td>upper_right</td></tr><tr><td>middle</td><td>middle_left</td><td>middle_center</td><td>middle_right</td></tr><tr><td>（3 段目）</td><td>…</td><td>…</td><td>…</td></tr></table><p>observe_environment に高さの引数を足し、解析器が 9 つの組み合わせをすべて受け付けるようにした。9 組すべてがカメラのプリセットに到達することを確認。<b>ツールは増やしていない</b>。</p><p class="src">出典：room-inspection 2026-12-15</p>`}},
  {k:'costmap を正しく渡す', d:'99（inscribed）と 100（lethal）を合算すると、安全の余裕を実際の占有と誤読する。互換の合計は残しつつ、分けて返す。'}
 ],
 context: [
  {k:'Prompt Cache', d:'入力の先頭が前回と同じなら、その部分はキャッシュから読まれ、費用と遅延が下がる。実測の命中率は 13〜19% だった。',
   ex:{t:'キャッシュ命中率が低かった理由', html:`<table><tr><th>API 要求</th><th>入力 token</th><th>キャッシュ命中</th><th>結果</th></tr><tr><td>45</td><td>3.26M</td><td>13%</td><td>CANCELLED</td></tr><tr><td>36</td><td>2.38M</td><td>14%</td><td>DONE</td></tr><tr><td>31</td><td>1.63M</td><td>18%</td><td>CANCELLED</td></tr><tr><td>16</td><td>0.74M</td><td>19%</td><td>DELEGATED</td></tr></table>
    <h6>毎回、履歴を書き換えていた</h6><p><code>select_input</code> が要求のたびに「直近 2 バッチの画像 / 直近 8 件の状態 / 直近 2 件の action 出力」の窓で履歴を圧縮し直していた。新しい結果が 1 件増えると窓がずれ、古い記録の中身が変わり、そこから後ろのキャッシュがすべて無効になる。</p>
    <div class="pfx"><div><small>要求 n</small><span></span><span></span><span></span><span></span><span class="tail"></span></div><div><small>要求 n+1（窓がずれる）</small><span></span><span class="mis"></span><span class="mis"></span><span class="mis"></span><span class="mis"></span><span class="tail"></span></div><div><small>要求 n+1（一方向の圧縮）</small><span></span><span></span><span></span><span></span><span class="mis"></span><span class="tail"></span></div></div>
    <div class="pfx-leg"><span><i style="background:#2f9a80"></i>キャッシュ命中</span><span><i style="background:#d2694a"></i>再書き込み</span><span><i style="background:#e4c88e"></i>末尾の状態（毎回変わる）</span></div>
    <p>見込み：命中率 60〜80%。最も小さな変更で、最も大きな効果。</p><p class="src">出典：開発履歴 1217 · 1</p>`}},
  {k:'Memory Compaction', d:'一度圧縮した記録は以後変えない。毎回ではなく、履歴が閾値を超えたときにまとめて圧縮し、その間の先頭を保つ。',
   ex:{t:'一方向・分割の圧縮', html:`<ul><li>記録は一度圧縮したら、その形で固定する</li><li>毎回は圧縮しない。token 数やバッチ数の閾値を超えたら、大きな区間をまとめて一度に圧縮する</li><li>二回の圧縮の間は、履歴の先頭がそのまま → キャッシュが効く</li><li>圧縮しても <code>evidence_id</code> などの参照は残す。原画像はディスクにあり、memory で読み直せる</li></ul><p class="src">出典：開発履歴 1217 · 1 / room-inspection</p>`}},
  {k:'変わる状態は末尾へ', d:'毎回変わる runtime_state は要求の末尾に置き、先頭の共通部分を保つ。user 役で運ぶので、Human の新しい指示と取り違えない前置きを付ける。'},
  {k:'画像は並列の単位で残す', d:'並列に読んだ画像は、直近 2 バッチのモデル応答の分をすべて保持する。実測：2 回の読み取りの 18 枚がすべて入力に残った。'},
  {k:'固定の情報を絞る', d:'固定するのは職責・身体・環境の概要だけ。技術の詳細と履歴は必要時に読み、環境は観察や明示の照会のときだけ取得する。'}
 ],
 memory: [
  {k:'Session Memory', d:'Attempt ごとの SDK SQLiteSession。モデルの発言・Tool Call・結果を、その Attempt の中だけで保持する。',
   ex:{t:'Session Memory の範囲', html:`<div class="two"><div class="box"><b>Session（Attempt の中）</b><ul><li>モデルの発言・Tool Call・ツール結果</li><li>読み込んだ Skill 本文・画像</li><li>Attempt が終わるとそのまま保存</li></ul></div><div class="box"><b>次の Attempt には自動で送らない</b><ul><li>前回の全会話・画像・Skill 本文</li><li>前回の結論を、新しい実時間の観測として扱わない</li><li>必要なものは Plan・要約・目録から読み直す</li></ul></div></div>`}},
  {k:'Run Memory の設計', d:'Run ⊃ Execution ⊃ Attempt。Run の全 Execution の簡単な目録を Context に入れ、現在の Plan は毎回末尾に。過去の詳細は必要時に読む。',
   ex:{t:'何を、どの範囲で引き継ぐか', html:`<table><tr><th>範囲</th><th>切り替え</th><th>Context に入るもの</th></tr><tr><td>Run</td><td>Human の New Run</td><td>Run 内の全 Execution の簡単な目録</td></tr><tr><td>Execution</td><td>Human の New Execution</td><td>最新の Plan（毎回末尾）＋ 直近 1 件の Attempt 要約</td></tr><tr><td>Attempt</td><td>Trigger ごと</td><td>Session の対話（その Attempt の中だけ）</td></tr></table>
    <h6>なぜ必要だったか</h6><p>Attempt が再開するたびに検収条件を定義し直し、Run からは少しの履歴片しか渡っていなかった。タスクの理解と進捗が引き継がれず、既存の Execution を見渡せなかった。</p><p class="src">出典：room-inspection · 理解・実行・検証で再分析</p>`}},
  {k:'Execution Plan', d:'Agent が自分で構造を決める Markdown。revision で同時の上書きを防ぎ、executions/<id>/PLAN.md に可読コピーを置く。',
   ex:{t:'持続する Plan がなかった', html:`<p>第 3 回の巡回は memory の呼び出しが 0 回、第 4 回は update_execution が 1 回だけ。短い decision / next と任意の handoff しかなく、継続して保守される Execution の文書がなかった。</p><h6>修正</h6><ul><li>Agent が決める Markdown の Plan を永続化し、Trigger をまたいで復元</li><li>観察・動作・検収と一緒に更新できる。固定の章立てや追加の 1 要求は強制しない</li><li>revision で並行の上書きを防ぐ。API 入力では古い Plan 本文を省き、最新の 1 つだけ</li><li>Plan は公開の理解・発見・進捗・次の一手だけ。実時間の測定・許可・完了の証拠ではない</li></ul><p class="src">出典：room-inspection 2026-12-15</p>`}},
  {k:'新しいタスクに古い結論を持ち込まない', d:'新しい指令でも Execution の履歴は保持する。ただし以前の「再開しない」などの結論を、活動中の Plan にしない。'},
  {k:'画像の索引と再読', d:'現 Execution の画像を、memory で 2〜6 枚まとめて読み直せる。過去の画像は、いま通れる空間がある証拠にはならない。'}
 ],
 goal: [
  {k:'観察タスクの検収', d:'移動だけでなく observation の条件を定義し、実際に保存した画像の evidence_id で照合する。視覚の正しさはモデルの判断として扱う。',
   ex:{t:'DONE の中身を読む', html:`<p>最終の Attempt：4 回の要求、動作 0。前の 2 回で記録済みの画像 18 枚を読み、3 回目で finish、4 回目で報告。</p><div class="box"><b>報告</b><p>見えた範囲の自動車は 0 台。黄色いフォークリフトは数えない。</p></div><ul><li>検収は「画像の出所が付いたモデルの判断」であり、場面の物体の真値ではない</li><li>遮られた・見えていない範囲は排除できない → 部屋全体の物理的な総数が 0 とは保証しない</li><li>この 4 回には、それ以前のナビゲーション・復旧・開発の反復は含まれない</li></ul><p class="src">出典：room-inspection · 晩の実測</p>`}},
  {k:'要求と中間手段を区別', d:'子動作の失敗は記録し、基準は緩めない。ただし Agent が自分で選んだ中間の手段は、証拠に基づいて変えてよい。',
   ex:{t:'0.25 m に届かない中間点', html:`<p>定位の保護から復旧したあと、最初の中間点の近く 0.34〜0.35 m で止まり、0.25 m の検収を満たさなかった。共通の判定が、委託した作業の列まで「変えられない元のナビゲーションの終点」と解釈したため、効果のない再試行が強まった。</p><div class="two"><div class="box"><b>変えてはいけない</b><ul><li>Human の要求と最終の検収</li><li>子動作の失敗の記録・安全の基準</li></ul></div><div class="box good"><b>変えてよい</b><ul><li>Agent が自分で選んだ中間地点・手段</li><li>証拠に基づく残りの作業の再計画</li></ul></div></div><p class="src">出典：room-inspection · 最後の発見</p>`}},
  {k:'接管と検収を切り離す', d:'接管の前に define を必須にしない。finish は同じタスクの新しい静止・空き状態を確認し、租約は要らない。新しい動作は以前の完了の証明を無効にする。'},
  {k:'未完了を正直に', d:'一部の区域しか見ていなければ「部屋全体の総数は不明」と報告する。条件を下げて成功にしない。',
   ex:{t:'第 3・4 回の報告', html:`<table><tr><th>回</th><th>実行</th><th>報告</th></tr><tr><td>第 3 回</td><td>50 要求・27 動作。05–06 区域へ自律で到達、04–05 の失敗後に取り消し・後退・横移動・旋回</td><td>04–06 の一部だけ観察。car は明確に識別されず、01–03 は未検査 → <b>全体の総数は不明</b></td></tr><tr><td>第 4 回</td><td>19 要求。約 10 m 移動後に定位の保護で停止、03–04 を撮影</td><td>03–06 の一部で car なし、01–02 は未検査 → <b>全体の総数は不明</b></td></tr></table><p class="src">出典：room-inspection 2026-12-15</p>`}}
 ],
 instructions: [
  {k:'タスク専用の手順を書かない', d:'巡回の順序・物体の数・専用の流れは入れない。固定の指示は約 7.7k 字に抑え、同じ指令で再テストする。'},
  {k:'方針は Skill へ', d:'「いつ使い、いつ使わないか」は Skill の参照ファイルへ移す。毎回送る文書には判断の拠り所だけを置く。'},
  {k:'「まず Status」をやめる', d:'第 3 回の 50 要求のうち Status が 37 回。安全は ROS の実行の門が担い、モデルは具体的な問いがあるときだけ照会する。',
   ex:{t:'37 回の Status 照会', html:`${DP_BAR([['navigation',20,1],['health',12,1],['arm',4,1],['summary',1,1]], 20, ' 回')}
    <p>37 回すべてが安全確認ではない。地図の目標の照会には用途があった。しかし繰り返しの健康調査、関係のない欄の付加、持続する Plan の欠如がコストを増やした。</p><ul><li>専用の状態は関連する情報だけを返す</li><li>「先に Status を確認する」という指示を取り除く</li><li>安全の判断は ROS の実行の門が担う</li></ul><p class="src">出典：room-inspection · 理解・実行・検証で再分析</p>`}}
 ],
 skill: [
  {k:'段階的な読み込み', d:'名称・簡介は毎回、本文と参照ファイルは必要なときだけ。すべての知識を毎回送らない。'},
  {k:'方策ではなく知識', d:'行動の列を固定せず、身体知識・適用の条件・確認の方法を渡す。決定はタスクの中で Agent が生成する。'},
  {k:'起動時の読み込み確認', d:'改名前の Skill パスを持つ旧いサービスが、最初の要求の前に FileNotFoundError で止まっていた。起動時に Skill の可読性を確かめ、欠けていれば利用不可として表示する。'}
 ],
 maps: [
  {k:'目録と直線距離', d:'navigation の照会で approach_pose と現在位置からの直線距離を返す（実測で棚の候補は約 6〜23 m）。経路長や到達できることの証明ではない。'},
  {k:'ID の目録 ≠ 空間の理解', d:'Segmentation の ID から棚の番号と中身は分かるが、位置関係は分からない。並び・通路・巡回の順は、目録とは別に渡す。'}
 ],
 control: [
  {k:'予算の扱いを統一', d:'300 要求を使い切ると MaxTurnsExceeded が一般の例外として ERROR になっていた。3600 秒超過と同じく INCOMPLETE（予算切れ）として扱う。',
   ex:{t:'予算切れは失敗ではない', html:`<table><tr><th>予算</th><th>修正前</th><th>修正後</th></tr><tr><td>3600 秒</td><td>INCOMPLETE（予算切れと説明）</td><td>同じ</td></tr><tr><td>300 要求</td><td>一般の <code>except Exception</code> → ERROR</td><td>INCOMPLETE（予算切れ）</td></tr></table><h6>追加する予算</h6><ul><li>token の予算：45 回の実行で入力 3.2M token。回数だけの制限では足りない</li><li>軽い注意：例えば 15 回目に、末尾の状態で「Plan を収束させるか、残りを System 1 に渡す」よう促す</li></ul><p class="src">出典：開発履歴 1217 · 3</p>`}},
  {k:'delegate で手放す', d:'1〜12 ステップを Mission Agent に渡し、受理した時点で租約を解放して Attempt を終える。以前は System 2 の中で実行の終了を待っていた。',
   ex:{t:'本当に「返す」', html:`<div class="two"><div class="box bad"><b>修正前</b><p>3 ステップの sequence や resume_original が、System 2 の中で実行の終了を待っていた。持続する実行の責任を System 1 に返していない。Status の照会を減らすだけでは解決しない構造の問題。</p></div><div class="box good"><b>修正後</b><p>Mission Agent が 1〜12 ステップのナビゲーション・方向撮影の列を受け取る。受理で租約を解放し、SDK の Attempt を終える。元のタスクの再開は、目標と契約を保ったまま未完了の後半だけを渡し直す。</p></div></div><p>離線テスト：偽のモデルが<b>1 回の要求</b>で引き渡しを完了。ライフサイクルは System 1 の作業を待たず、取り消しもしない。</p><p class="src">出典：room-inspection · System 2 の介入の位置づけ</p>`}},
  {k:'defer（目的のある待機）', d:'待つ間は API のループを占有しない。何を待つかを説明し、時刻を決めて同じ Execution に再入する。'},
  {k:'continue_execution', d:'読み取りだけの分析で「元の作業を続ければよい」と判断したら、租約・RPC・動作なしで分析を終える。'},
  {k:'AttemptState の分離', d:'サービスの状態と Attempt の状態を分ける。recover() が約 30 の欄を手で初期化し、忘れると前回の状態が次に持ち越されていた。Trigger ごとに新しい AttemptState を作る。'},
  {k:'前提条件の表', d:'動作ごとの前提（Skill・租約・定義済みの目標・静止・消費する動作数）を一つの表にまとめ、同じ関数で検査する。リスクに応じた権限の説明にもそのまま使える。'},
  {k:'Trigger は構造で判断', d:'英語の正規表現（go to X）ではなく、System 1 が解析した mission / plan で接管の可否を判断する。Domain planning handoff の印を既存の入口と共有する。'}
 ],
 robotsw: [
  {k:'camera_costmap_guard', d:'カメラで観察したあと costmap に残る偽の障害物を、ナビゲーションの開始を待たずに自動で清掃する。',
   ex:{t:'観察が、ナビゲーションを諦めさせていた', html:`<p>カメラは中立に戻り、新しい深度点群は近くの障害物 0 なのに、地図には前方 0.55〜0.71 m に致命的な占有格子が 8 つ残っていた。清掃はナビゲーションの開始前にしかなく、Agent は観察 → 地図の照会で残像に阻まれ、ナビゲーションを始めなかった。</p><h6>修正（ROS 層）</h6><ul><li>原始の観察データは保持。ナビゲーション用の点群は、中立で安定した後の時刻のフレームだけを受け付ける</li><li>カメラが戻るたびに、台車の静止・新しい点群・地図の更新を待って自動で清掃し、清掃後の新しいデータを待つ</li><li>更新中の地図は「利用不可」と示し、現在の障害物や空きとして使わせない</li><li>保護・膨張の値と Isaac 環境は変えていない</li></ul><table><tr><th>視角</th><th>READY まで</th><th>近くの致命格子</th></tr><tr><td>upper_left</td><td>4.74 s</td><td>0</td></tr><tr><td>upper_center</td><td>2.93 s</td><td>0</td></tr><tr><td>upper_right</td><td>4.45 s</td><td>0</td></tr></table><p class="src">出典：room-inspection · 優先の修正</p>`}},
  {k:'Health と PB', d:'必要なときだけ Robot Health Summary・定位・PB の活動 / 待機 / 最近の完了を返す。task_control(recovery_reply) で現在の単一の confirm_action を承認または拒否する。'},
  {k:'安全は下位に', d:'定位・衝突・停止の保護は弱めない。System 2 の判断はこれらの門を越えられず、迂回もしない。'}
 ],
 hardware: [
  {k:'カメラの自由度', d:'台車・Arm Pose・Lift は観察の条件を変える別々の自由度。相対位置・視線の方向・視点の高さのどれを変えるかで選ぶ。'},
  {k:'定位の一貫性', d:'実行中に定位が繰り返し失われることがあった。瞬間的な OK や低い RTF を、恒久的な運動の許可とみなさない。'}
 ]
};
Object.entries(DP_TERMS).forEach(([k, v]) => { if (DESIGN_PHILOSOPHY.modules[k]) DESIGN_PHILOSOPHY.modules[k].terms = v; });
