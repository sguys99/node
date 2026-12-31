"""프로젝트 루트에서 두 작업 환경의 연결 상태를 점검한다. Python 3.11 이상."""
import json
from pathlib import Path
import tomllib

root = Path(__file__).resolve().parents[1]
codex = root / ".codex"
claude = root / ".claude"
skills = root / ".agents/skills"


def verify(ok, message):
    if not ok:
        raise SystemExit(message)


verify("@AGENTS.md" in (root / "CLAUDE.md").read_text().splitlines(), "공통 지침 연결 누락")
lock = json.loads((root / "skills-lock.json").read_text())["skills"]
names = {p.name for p in skills.iterdir() if p.is_dir()}
missing = sorted(set(lock) - names)
verify(not missing, f"스킬 복원 필요 {missing} — docs/agent-tools.md 참고")
for name in names:
    source = skills / name / "SKILL.md"
    link = claude / "skills" / name
    verify(source.is_file(), f"스킬 원본 누락 {source}")
    verify(link.is_symlink() and not link.readlink().is_absolute() and link.resolve() == source.parent, f"상대 링크 점검 필요 {link}")
for link in (claude / "skills").iterdir():
    verify(link.name in names, f"Codex 스킬 누락 {link.name}")

servers = tomllib.loads((codex / "config.toml").read_text())["mcp_servers"]
other = json.loads((root / ".mcp.json").read_text())["mcpServers"]
verify(servers.keys() == other.keys(), "MCP 서버 목록 불일치")
for key, server in servers.items():
    for field in ("command", "args", "url"):
        verify(server.get(field) == other[key].get(field), f"{key}의 {field} 불일치")
args = servers["playwright"]["args"]
json.loads((root / args[args.index("--config") + 1]).read_text())

roles = list((codex / "agents").glob("*.toml"))
for file in roles:
    role = tomllib.loads(file.read_text())
    targets = list((claude / "agents").glob(f"*/{file.stem}.md"))
    verify(role["name"] == file.stem and len(targets) == 1, f"역할 연결 누락 {file}")
    verify(str(targets[0].relative_to(root)) in role["developer_instructions"], f"역할 경로 오류 {file}")
print(f"공통 스킬 {len(names)}개, 잠금 항목 {len(lock)}개, MCP {len(servers)}개, 역할 {len(roles)}개 확인")
