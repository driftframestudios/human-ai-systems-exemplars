# Check a public section link from the command line

A human-readable link can land on the right article and miss the figure named by the caption. First read the URI annotation from the delivered PDF and compare the complete string with the author's expected link. Then check the public page for the named target.

This example queries one known public article without sending the PDF. Use it in a temporary working directory. The request has a time limit, a response-size cap and no redirect following. If the response redirects, inspect the new destination before deciding to contact it.

```sh
url='https://vik.guru/who-to-believe-reviews-platform/'
code=$(curl --disable --proto '=https' --silent --show-error --max-time 15 --max-filesize 2097152 --output article.html --write-out '%{http_code}' "$url") &&
  test "$code" = 200 &&
  python3 - article.html wtb-figure-dual-stack-system <<'PY'
from html.parser import HTMLParser
from pathlib import Path
import sys

class Targets(HTMLParser):
    def __init__(self):
        super().__init__()
        self.targets = set()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get("id"):
            self.targets.add(attrs["id"])
        if tag == "a" and attrs.get("name"):
            self.targets.add(attrs["name"])

page, fragment = sys.argv[1:]
parser = Targets()
parser.feed(Path(page).read_text(encoding="utf-8"))
parser.close()
if fragment not in parser.targets:
    raise SystemExit("The returned HTML lacks the expected static target.")
print("The returned page contains the expected static target.")
PY
```

Use the response's declared encoding for another page and decode percent escapes in the fragment. A missing static target can also mean the page creates the target after JavaScript runs. For a scripted plate-history demo, the corresponding observation is a browser assertion on its selected history pane. A link checker can run that assertion through the team's existing browser harness. A person can judge whether the pane supports the action promised in the caption.
