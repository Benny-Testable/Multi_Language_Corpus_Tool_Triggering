"""PyDriller churn for the Java side of the monorepo.

usage: churn.py <java-root> <output.json>
Exit contract: 0 ran / 1 failed / 4 not-installed.
"""
import json
import os
import sys

try:
    from pydriller import Repository
except ImportError as exc:
    print("pydriller is not installed: %s" % exc)
    sys.exit(4)


def main(java_root, out_path):
    java_root = os.path.abspath(java_root)
    repo_root = os.path.dirname(java_root)
    prefix = os.path.basename(java_root) + "/"
    commits, authors, files = 0, {}, {}
    for commit in Repository(repo_root).traverse_commits():
        touched = []
        for mod in commit.modified_files:
            path = (mod.new_path or mod.old_path or "").replace(os.sep, "/")
            if path.startswith(prefix):
                touched.append((path[len(prefix):], mod.added_lines, mod.deleted_lines))
        if not touched:
            continue
        commits += 1
        authors[commit.author.name] = authors.get(commit.author.name, 0) + 1
        for path, added, deleted in touched:
            entry = files.setdefault(path, {"changes": 0, "added": 0, "deleted": 0})
            entry["changes"] += 1
            entry["added"] += added
            entry["deleted"] += deleted
    if not commits:
        print("no history found under %s" % prefix)
        return 1
    with open(out_path, "w") as handle:
        json.dump({"tool": "PyDriller", "commits": commits, "authors": authors,
                   "files": files}, handle, indent=2, sort_keys=True)
    print("pydriller: %d commits, %d authors, %d files" % (commits, len(authors), len(files)))
    return 0


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print(__doc__)
        sys.exit(1)
    sys.exit(main(sys.argv[1], sys.argv[2]))
