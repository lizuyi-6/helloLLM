"""08_agent.py —— 最小 Agent 循环的最小演示。

运行:
    python experiments/python/08_agent.py

你会看到:
- Agent ≈ LLM + 状态 + 工具 + 循环 + 停止条件。
- "工具调用"分两半:模型只决定"调哪个工具、传什么参数";
  真正执行工具的是模型外面的程序,执行结果再作为"观察"喂回模型。

重要说明:本文件用一个"基于规则的假 LLM"来演示循环结构(真实 LLM 需要 API/模型)。
循环结构与工具调用机制与真实 Agent 完全一致,只是"决策"这一步被简化成了规则。
"""
import sys
sys.stdout.reconfigure(encoding="utf-8")  # Windows 控制台默认 GBK,强制 UTF-8 避免打印特殊字符报错

import re


# ---- 工具:每个工具有一个 schema(说明)和一个真正的执行函数 ----
def tool_calc(expression):
    """只允许数字和 + - * / ( ) . 的安全计算。"""
    if any(c not in "0123456789+-*/.() " for c in expression):
        return "错误:表达式含非法字符"
    try:
        return str(eval(expression, {"__builtins__": {}}, {}))
    except Exception as e:
        return f"错误:{e}"


def tool_weather(city):
    return {"北京": "晴 18℃", "上海": "多云 22℃", "深圳": "雷阵雨 27℃"}.get(city, f"{city}:暂无数据")


TOOLS = {
    "calc": (tool_calc, {"expression": "要计算的算式,如 12*(3+4)"}),
    "weather": (tool_weather, {"city": "城市名,如 北京"}),
}


# ---- 假 LLM:用规则模拟"模型决定下一步做什么" ----
def fake_llm_decide(history):
    last = history[-1]
    if re.fullmatch(r"\d+(\.\d+)?", last.strip()):            # 已经是数字结果 -> 结束
        return {"stop": True, "answer": last.strip()}
    expr = "".join(c for c in last if c in "0123456789+-*/.() ").replace(" ", "")
    if re.search(r"\d", expr) and any(op in expr for op in "+-*/"):  # 含算式 -> 计算
        return {"tool": "calc", "args": {"expression": expr}}
    for city in ["北京", "上海", "深圳"]:
        if city in last:
            return {"tool": "weather", "args": {"city": city}}
    if "天气" in last:
        return {"tool": "weather", "args": {"city": "北京"}}
    return {"stop": True, "answer": last}                     # 否则结束


# ---- Agent 循环 ----
def run_agent(goal, max_steps=5):
    print(f"目标: {goal}\n" + "-" * 44)
    history = [goal]
    for step in range(1, max_steps + 1):
        decision = fake_llm_decide(history)
        print(f"[步骤{step}] 决策: {decision}")
        if decision.get("stop"):
            print(f"[完成] 最终回答: {decision['answer']}\n")
            return
        fn, _schema = TOOLS[decision["tool"]]
        result = fn(**decision["args"])            # <-- 真正执行发生在"模型"外面
        print(f"         执行 {decision['tool']}({decision['args']}) -> 观察: {result}")
        history.append(str(result))
    print("[停止] 达到最大步数,强制结束。\n")


run_agent("请帮我计算这个表达式: 12 * (3 + 4)")
print("=" * 44)
run_agent("今天北京天气怎么样")
print("\n观察:模型自己从不执行任何函数,它只输出'调哪个工具、传什么参数';")
print("执行由外部程序完成,结果作为观察拼回上下文,再进入下一轮。这就是 Agent 的本质。")
