/* Case metadata and associations. One case file may serve several module / overall pages. */
const SYSTEM2_EXAMPLE_CASES = [
  {
    "id": "01",
    "file": "example-01.html",
    "title": "地図に基づく環境知識の付与",
    "titleEn": "Map-based environmental knowledge",
    "summary": "地図・空間知識を加え、巡回順と制約の理解を支える。",
    "targets": [
      "module:maps"
    ],
    "label": "地図の知識"
  },
  {
    "id": "02",
    "file": "example-02.html",
    "title": "Agentの目標とRobot Skillの整合",
    "titleEn": "Aligning Agent goals with Robot Skills",
    "summary": "上位の目標と、下位 Skill の許容値・完了条件を合わせる。",
    "targets": [
      "module:goal",
      "module:tools"
    ],
    "label": "目標と Skill"
  },
  {
    "id": "03",
    "file": "example-03.html",
    "title": "身体構造の理解と証拠の十分性",
    "titleEn": "Body awareness and sufficient evidence",
    "summary": "身体と視野を理解し、判断に必要な証拠を確かめる。",
    "targets": [
      "module:skill",
      "module:instructions"
    ],
    "label": "身体と視野"
  },
  {
    "id": "04",
    "file": "example-04.html",
    "title": "制約と自律性のバランス",
    "titleEn": "Balancing constraints and autonomy",
    "summary": "規則を整理し、Agent の役割と自律性を明確にする。",
    "targets": [
      "module:instructions"
    ],
    "label": "制約と自律性"
  },
  {
    "id": "05",
    "file": "example-05.html",
    "title": "System 1とSystem 2の責務分離",
    "titleEn": "Separating System 1 and System 2",
    "summary": "通常実行の条件確認を下位へ分け、不要な推論を減らす。",
    "targets": [
      "overall:think-do"
    ],
    "label": "責務の分離"
  }
];
