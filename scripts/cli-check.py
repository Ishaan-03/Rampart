"""Checks every `aws ...` command in the playbooks and case studies against the AWS CLI's own command tables.

The CLI ships the full list of services, operations and options, so no network, account or credentials are needed:
nothing is ever run against AWS. Usage: python3 scripts/cli-check.py [content folder]   (needs: pip install awscli)

`az` and `gcloud` commands are checked with the tool's own --help, which needs no account either. A tool that is not
installed is skipped with a message.
"""
import pathlib
import re
import shlex
import shutil
import subprocess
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


def other_commands(text, tool):
    """Yields each command of another cloud tool, from shell blocks and from code inside a sentence."""
    for lang, body in re.findall(r"^```(\w*)[^\n]*\n(.*?)^```", text, re.S | re.M):
        if lang in SHELLS:
            for line in re.sub(r"\\\n\s*", " ", body).splitlines():
                for m in re.finditer(rf"(?:^\s*(?:\$ )?|[|;&(]\s*){tool}\s+(?=[a-z])", line):
                    yield line[m.end() :]
    prose = re.sub(r"^```.*?^```", "", text, flags=re.S | re.M)
    for span in re.findall(rf"`{tool} ([a-z][^`\n]*)`", prose):
        yield span


def check_with_help(tool, tokens, seen):
    """Asks the tool for the help page of a command. Only plain lower-case words reach it, and always with --help."""
    path = []
    for token in tokens:
        if not re.fullmatch(r"[a-z][a-z0-9-]*", token):
            break
        path.append(token)
    name = " ".join([tool, *path])
    if name not in seen:
        run = subprocess.run([shutil.which(tool), *path, "--help"], capture_output=True, text=True, timeout=120)
        seen[name] = run.stdout if run.returncode == 0 else None
    if seen[name] is None:
        return f"unknown command: {name}"
    for option in sorted({t.split("=", 1)[0] for t in tokens if t.startswith("--")}):
        if not re.search(rf"(?<![\w-]){re.escape(option)}(?![\w-])", seen[name]):
            return f"{name} has no option {option}"
    return None


def check_other_tools(root):
    bad = 0
    for tool, label in (("az", "Azure"), ("gcloud", "Google Cloud")):
        found = [(f, c) for f in sorted(root.glob("*/*/index.mdx")) for c in other_commands(f.read_text(encoding="utf8"), tool)]
        if found and not shutil.which(tool):
            print(f"{label} commands: {len(found)} not checked, because {tool} is not installed here.")
            continue
        seen, wrong = {}, 0
        for file, command in found:
            try:
                problem = check_with_help(tool, split(command), seen)
            except (ValueError, subprocess.TimeoutExpired) as error:
                problem = f"cannot check: {error}"
            if problem:
                wrong += 1
                print(f"ERROR {file}: {problem}\n      in: {tool} {command[:160]}")
        print(f"{label} commands: {len(found)} checked, {wrong} wrong.")
        bad += wrong
    return bad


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
    bad += check_other_tools(root)
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
