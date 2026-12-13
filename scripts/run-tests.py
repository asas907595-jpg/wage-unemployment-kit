#!/usr/bin/env python3
"""알바노동랩 테스트 러너.

1) 계산 로직 단위 테스트 (scripts/test-calculators.js)를 dukpy로 실행
2) 각 계산기 페이지의 HTML 기본값을 추출해 실제 UI 스크립트를 최소 DOM에서 실행하고
   결과 텍스트가 기대값과 일치하는지 확인

실행: python3 scripts/run-tests.py
"""
import json
import re
import sys
from pathlib import Path

import dukpy

ROOT = Path(__file__).resolve().parent.parent


def read(rel):
    return (ROOT / rel).read_text(encoding="utf-8")


def concat(*paths):
    return "\n;\n".join(read(p) for p in paths)


def run_js(code):
    wrapped = "var __LOG=[];\nfunction print(s){__LOG.push(String(s));}\n" + code
    wrapped += "\n;JSON.stringify({log: __LOG, value: (typeof __VALUE !== 'undefined' ? __VALUE : null)});"
    out = dukpy.evaljs(wrapped)
    return json.loads(out)


def extract_defaults(html):
    """페이지의 input/select 기본값을 id 기준으로 뽑는다."""
    defaults = {}
    # input (checkbox 포함)
    for m in re.finditer(r"<input\b([^>]*)>", html, re.I):
        attrs = m.group(1)
        idm = re.search(r'\bid="([^"]+)"', attrs)
        if not idm:
            continue
        eid = idm.group(1)
        typ = re.search(r'\btype="([^"]+)"', attrs)
        typ = typ.group(1).lower() if typ else "text"
        if typ == "checkbox":
            defaults[eid] = {"checked": "checked" in attrs.lower()}
        else:
            vm = re.search(r'\bvalue="([^"]*)"', attrs)
            defaults[eid] = {"value": vm.group(1) if vm else ""}
    # select: 선택된 option
    for m in re.finditer(r"<select\b([^>]*)>(.*?)</select>", html, re.I | re.S):
        idm = re.search(r'\bid="([^"]+)"', m.group(1))
        if not idm:
            continue
        eid = idm.group(1)
        body = m.group(2)
        selected = None
        first = None
        for om in re.finditer(r"<option\b([^>]*)>(.*?)</option>", body, re.I | re.S):
            oattrs = om.group(1)
            vm = re.search(r'\bvalue="([^"]*)"', oattrs)
            val = vm.group(1) if vm else re.sub(r"<[^>]+>", "", om.group(2)).strip()
            if first is None:
                first = val
            if re.search(r"\bselected\b", oattrs, re.I):
                selected = val
        defaults[eid] = {"value": selected if selected is not None else (first or "")}
    return defaults


def test_calculators():
    code = (
        "var __LOG=[];\nfunction print(s){__LOG.push(String(s));}\n"
        + concat("js/core.js", "js/calc-weekly.js", "js/calc-unemployment.js",
                 "js/calc-insurance.js", "js/calc-overtime.js")
        + "\n;\n" + read("scripts/test-calculators.js")
    )
    out = dukpy.evaljs(code + "\n;JSON.stringify({log: __LOG});")
    data = json.loads(out)
    logs = data["log"]
    result_line = ""
    for line in logs:
        if line.startswith("TESTS="):
            result_line = line
        elif line.startswith("FAIL"):
            print("  " + line)
    m = re.match(r"TESTS=(\d+) FAILS=(\d+)", result_line)
    if not m:
        raise SystemExit("단위 테스트 결과를 읽지 못했습니다: " + result_line)
    total, fails = int(m.group(1)), int(m.group(2))
    print(f"[1] 계산 로직 단위 테스트: {total - fails}/{total} 통과")
    return total, fails


CASES = [
    {
        "page": "index.html",
        "scripts": ["js/core.js", "js/calc-weekly.js", "js/ui-quick.js"],
        "expect": {
            "q-holiday": "41,280원",
            "q-week": "247,680원",
            "q-month": "1,076,170원",
        },
        "contains": {"q-note": "충족", "q-eff": "12,384원"},
    },
    {
        "page": "calculators/weekly-pay.html",
        "scripts": ["js/core.js", "js/calc-weekly.js", "js/calc-insurance.js", "js/ui-weekly.js"],
        "expect": {
            "r-holiday": "41,280원",
            "r-workpay": "206,400원",
            "r-weekpay": "247,680원",
            "r-monthpay": "1,076,170원",
            "r-holiday-hours": "4.0시간",
            "r-monthhours": "104.3시간",
            "r-effective": "12,384원",
        },
        "contains": {"r-note": "충족"},
    },
    {
        "page": "calculators/unemployment.html",
        "scripts": ["js/core.js", "js/calc-unemployment.js", "js/ui-unemployment.js"],
        "expect": {
            "r-daily": "66,048원",
            "r-days": "150일",
            "r-total": "9,907,200원",
            "r-fourweek": "1,849,344원",
            "r-lower": "66,048원",
            "r-upper": "68,100원",
            "r-base": "97,826원",
        },
        "contains": {"r-applied": "하한액", "r-eligible": "180일 요건 충족"},
    },
    {
        "page": "calculators/four-insurance.html",
        "scripts": ["js/core.js", "js/calc-insurance.js", "js/ui-insurance.js"],
        "expect": {
            "r-emp-total": "291,520원",
            "r-np-e": "142,500원",
            "r-nh-e": "107,850원",
            "r-ltc-e": "14,170원",
            "r-ei-e": "27,000원",
            "r-net": "2,708,480원",
            "r-er-total": "343,120원",
            "r-rate": "9.72%",
            "r-total": "634,640원",
        },
        "contains": {"r-minwage": "이상입니다", "r-np-base": "3,000,000원"},
    },
    {
        "page": "calculators/overtime.html",
        "scripts": ["js/core.js", "js/calc-overtime.js", "js/ui-overtime.js"],
        "expect": {
            "r-total": "505,680원",
            "r-basepay": "412,800원",
            "r-ot": "92,880원",
            "r-month": "2,197,180원",
            "r-premium": "30,960원",
        },
        "contains": {"r-hours": "46.0시간", "r-note": "5인 이상"},
    },
]


def test_ui():
    total = 0
    fails = 0
    for case in CASES:
        page = case["page"]
        html = read(page)
        defaults = extract_defaults(html)
        # DOM 스텁은 UI 스크립트보다 먼저 로드해야 한다.
        pre = [s for s in case["scripts"] if not Path(s).name.startswith("ui-")]
        uis = [s for s in case["scripts"] if Path(s).name.startswith("ui-")]
        code = (
            "var DEFAULTS = " + json.dumps(defaults, ensure_ascii=False) + ";\n"
            + concat(*pre)
            + "\n;\n" + read("scripts/dom-stub.js")
            + "\n;\n" + concat(*uis)
            + "\n;\n" + read("js/common.js")
            + "\n;JSON.stringify({out: __snapshot()});"
        )
        rendered = json.loads(dukpy.evaljs(code))["out"]

        problems = []
        for rid, expected in case.get("expect", {}).items():
            total += 1
            actual = rendered.get(rid, {}).get("text", "")
            if actual != expected:
                fails += 1
                problems.append(f"{rid}: 기대 '{expected}' / 실제 '{actual}'")

        for rid, needle in case.get("contains", {}).items():
            total += 1
            actual = rendered.get(rid, {}).get("text", "")
            if needle not in actual:
                fails += 1
                problems.append(f"{rid}: '{needle}' 미포함 ('{actual}')")

        # 결과 요소에 NaN/undefined/- 가 남아 있지 않은지
        for rid in case.get("expect", {}):
            total += 1
            actual = rendered.get(rid, {}).get("text", "")
            if ("NaN" in actual) or ("undefined" in actual) or actual.strip() in ("", "-"):
                fails += 1
                problems.append(f"{rid}: 비정상 출력 '{actual}'")

        status = "OK" if not problems else "FAIL"
        print(f"    - {page} [{status}]")
        for p in problems:
            print("        " + p)
    print(f"[2] 계산기 화면 렌더링 테스트: {total - fails}/{total} 통과")
    return total, fails


def main():
    print("알바노동랩 검증 시작\n")
    t1, f1 = test_calculators()
    t2, f2 = test_ui()
    total, fails = t1 + t2, f1 + f2
    print(f"\n합계: {total - fails}/{total} 통과, 실패 {fails}")
    if fails:
        sys.exit(1)
    print("모든 테스트 통과 (100%)")


if __name__ == "__main__":
    main()
