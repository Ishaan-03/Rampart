"""Checks every `aws ...` command in the playbooks and case studies against the AWS CLI's own command tables.

The CLI ships the full list of services, operations and options, so no network, account or credentials are needed:
nothing is ever run against AWS. Usage: python3 scripts/cli-check.py [content folder]   (needs: pip install awscli)
"""
import pathlib
import re
import shlex
import sys

from awscli.clidriver import create_clidriver

SHELLS = {"", "bash", "sh", "shell", "console"}


def commands(text):
    """Yields each aws command in a fenced shell block, with line continuations joined."""
    for lang, body in re.findall(r"^```(\w*)[^\n]*\n(.*?)^```", text, re.S | re.M):
        if lang not in SHELLS:
            continue
        for line in re.sub(r"\\\n\s*", " ", body).splitlines():
            line = re.sub(r"^\s*\$ ", "", line)
            # A command can also sit inside $( ) or after a pipe.
            for m in re.finditer(r"(?:^|[|;&(]\s*)aws\s+(?=[a-z-])", line):
                yield line[m.end() :]


def split(command):
    # A nested $( ) is checked on its own, so here it only counts as a value.
    while (flat := re.sub(r"\$\([^()]*\)", "VALUE", command)) != command:
        command = flat
    lexer = shlex.shlex(command, posix=True, punctuation_chars="|;&()<>")
    lexer.whitespace_split = True
    lexer.commenters = "#"
    out = []
    for token in lexer:
        if set(token) <= set("|;&()<>"):
            break
        out.append(token)
    return out


def check(tokens, driver, top_table, global_options):
    table, path, node = top_table, [], None
    while tokens and table and not tokens[0].startswith("-"):
        name = tokens.pop(0)
        if name not in table:
            return f"unknown command: aws {' '.join(path + [name])}"
        node = table[name]
        path.append(name)
        table = getattr(node, "subcommand_table", None) if hasattr(node, "subcommand_table") else None
        if table is None and hasattr(node, "_get_command_table"):
            table = node._get_command_table()
    if len(path) == 1 and table and path[0] not in {"configure", "login", "logout", "help"}:
        return f"incomplete command: aws {' '.join(path)}"
    args = dict(getattr(node, "arg_table", None) or {})
    known = set(args) | global_options
    used = {t.split("=", 1)[0][2:] for t in tokens if t.startswith("--")}
    for option in sorted(used - known):
        return f"aws {' '.join(path)} has no option --{option}"
    # "wait" and custom commands such as "s3 ls" take their own arguments, so only plain API calls are checked for these.
    if "cli-input-json" in args and not used & {"cli-input-json", "cli-input-yaml", "generate-cli-skeleton"}:
        missing = sorted(n for n, a in args.items() if getattr(a, "required", False) and n not in used)
        if missing:
            return f"aws {' '.join(path)} needs --{', --'.join(missing)}"
    return None


def main():
    root = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "content")
    driver = create_clidriver()
    top = driver._get_command_table()
    options = set(driver._get_argument_table())
    count, bad = 0, 0
    for file in sorted(root.glob("*/*/index.mdx")):
        for command in commands(file.read_text(encoding="utf8")):
            count += 1
            try:
                problem = check(split(command), driver, top, options)
            except ValueError as error:
                problem = f"cannot parse: {error}"
            if problem:
                bad += 1
                print(f"ERROR {file}: {problem}\n      in: aws {command[:160]}")
    print(f"AWS commands: {count} checked, {bad} wrong.")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
