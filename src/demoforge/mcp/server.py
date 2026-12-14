"""FastMCP-compatible tool definitions for DemoForge."""

from __future__ import annotations

from typing import Any

from demoforge.domain.engine import compute_platform_pricing, execute_compile_render_plan
from demoforge.domain.models import EvaluationRequestDTO


def list_mcp_tools() -> list[dict[str, str]]:
    return [
        {
            "name": "demoforge_compile_render_plan",
            "description": "Compiles .wc browser walkthroughs, 60fps 16:9/9:16 Visual Studio timelines, and Kokoro ONNX voiceovers with deterministic integer ZAR-cent unit economics.",
        },
        {
            "name": "demoforge_get_pricing",
            "description": "Return canonical integer ZAR-cent pricing tier.",
        },
    ]


def invoke_mcp_tool(name: str, arguments: dict[str, Any]) -> dict[str, Any]:
    if name == "demoforge_get_pricing":
        return compute_platform_pricing().model_dump()
    if name == "demoforge_compile_render_plan":
        req = EvaluationRequestDTO(**arguments)
        return execute_compile_render_plan(req).model_dump()
    raise ValueError(f"Unknown MCP tool: {name}")
