#!/usr/bin/env python3
"""Extract .eml submissions into mail/work/<id>/ for AI-assisted organization.

Usage:
    python mail/tools/extract_mail.py                # process every mail/inbox/*.eml
    python mail/tools/extract_mail.py a.eml b.eml    # process specific files
    python mail/tools/extract_mail.py --force ...    # re-extract already processed mail

Each mail becomes:
    mail/work/<YYYYMMDD-abcd1234>/meta.json
    mail/work/<YYYYMMDD-abcd1234>/body.txt
    mail/work/<YYYYMMDD-abcd1234>/body.html   (only when the mail has an HTML part)
    mail/work/<YYYYMMDD-abcd1234>/attachments/...
and mail/work/index.json is refreshed as a quick overview for the organizer.

The script only reads local files; it never connects to the network.
mail/inbox/ and mail/work/ are gitignored and must stay out of the public repo.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from datetime import datetime, timezone
from email import policy
from email.message import EmailMessage
from email.parser import BytesParser
from email.utils import parseaddr, parsedate_to_datetime
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_INBOX = ROOT / "mail" / "inbox"
DEFAULT_OUT = ROOT / "mail" / "work"

BLOCK_TAGS = {
    "address", "article", "blockquote", "br", "div", "dl", "dt", "dd",
    "fieldset", "figcaption", "figure", "footer", "form", "h1", "h2", "h3",
    "h4", "h5", "h6", "header", "hr", "li", "main", "nav", "ol", "p", "pre",
    "section", "table", "tbody", "td", "tfoot", "th", "thead", "tr", "ul",
}
SKIP_TAGS = {"script", "style", "head", "title", "meta", "link", "svg"}


class _HTMLText(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.chunks: list[str] = []
        self._skip_depth = 0

    def handle_starttag(self, tag: str, attrs) -> None:  # noqa: ANN001
        if tag in SKIP_TAGS:
            self._skip_depth += 1
            return
        if self._skip_depth:
            return
        if tag == "br":
            self.chunks.append("\n")
        elif tag == "li":
            self.chunks.append("\n- ")
        elif tag in BLOCK_TAGS:
            self.chunks.append("\n")

    def handle_startendtag(self, tag: str, attrs) -> None:  # noqa: ANN001
        if not self._skip_depth and tag == "br":
            self.chunks.append("\n")

    def handle_endtag(self, tag: str) -> None:
        if tag in SKIP_TAGS:
            self._skip_depth = max(0, self._skip_depth - 1)
            return
        if self._skip_depth:
            return
        if tag in BLOCK_TAGS:
            self.chunks.append("\n")

    def handle_data(self, data: str) -> None:
        if not self._skip_depth:
            self.chunks.append(data)

    def text(self) -> str:
        return clean_text("".join(self.chunks))


def clean_text(value: str) -> str:
    value = value.replace("\r\n", "\n").replace("\r", "\n")
    value = value.replace("\u00a0", " ").replace("\u200b", "")
    lines = [re.sub(r"[ \t]+$", "", line) for line in value.split("\n")]
    value = "\n".join(lines)
    value = re.sub(r"\n{3,}", "\n\n", value)
    return value.strip()


def html_to_text(html: str) -> str:
    parser = _HTMLText()
    try:
        parser.feed(html)
        parser.close()
    except Exception:  # noqa: BLE001 - malformed HTML should never abort extraction
        pass
    return parser.text()


def decode_payload(part: EmailMessage) -> str:
    raw = part.get_payload(decode=True)
    if raw is None:
        content = part.get_content()
        return content if isinstance(content, str) else ""
    charsets = [part.get_content_charset(), "utf-8", "gb18030", "big5", "latin-1"]
    for charset in charsets:
        if not charset:
            continue
        try:
            return raw.decode(charset)
        except (LookupError, UnicodeDecodeError):
            continue
    return raw.decode("utf-8", errors="replace")


def decode_bytes(part: EmailMessage) -> bytes:
    raw = part.get_payload(decode=True)
    if raw is not None:
        return raw
    content = part.get_content()
    if isinstance(content, bytes):
        return content
    return str(content).encode("utf-8", errors="replace")


def safe_filename(name: str, fallback: str) -> str:
    name = (name or "").replace("\\", "/").split("/")[-1].strip()
    name = re.sub(r'[\x00-\x1f<>:"|?*]+', "_", name).strip(". ")
    if not name:
        name = fallback
    if len(name) > 120:
        stem, dot, ext = name.rpartition(".")
        name = f"{stem[:100]}{dot}{ext[:16]}" if dot else name[:120]
    return name


def format_header_date(value) -> tuple[str, str]:
    raw = str(value or "").strip()
    if not raw:
        return "", ""
    try:
        dt = parsedate_to_datetime(raw)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.isoformat(timespec="seconds"), dt
    except (TypeError, ValueError, IndexError):
        return raw, None


class Extractor:
    def __init__(self, source: Path, out_root: Path, force: bool = False) -> None:
        self.source = source
        self.out_root = out_root
        self.force = force
        self.plain_parts: list[str] = []
        self.html_parts: list[str] = []
        self.attachments: list[dict] = []
        self.notes: list[str] = []
        self._attachment_dir: Path | None = None
        self._used_names: set[str] = set()

    # -- walking -----------------------------------------------------------
    def walk(self, part: EmailMessage) -> None:
        content_type = part.get_content_type()
        disposition = part.get_content_disposition()
        filename = part.get_filename()

        if content_type == "message/rfc822":
            payload = part.get_payload()
            if isinstance(payload, list):
                self.notes.append("邮件中包含转发/附件邮件（message/rfc822），已合并其正文与附件。")
                for nested in payload:
                    self.walk(nested)
            return

        if part.is_multipart():
            for child in part.iter_parts():
                self.walk(child)
            return

        is_attachment = disposition == "attachment" or bool(filename)
        if is_attachment:
            self.save_attachment(part, filename, content_type)
            return

        if content_type == "text/plain":
            self.plain_parts.append(decode_payload(part))
        elif content_type == "text/html":
            self.html_parts.append(decode_payload(part))
        elif content_type.startswith("text/"):
            self.plain_parts.append(decode_payload(part))
        else:
            # inline image or other binary part without filename
            self.save_attachment(part, f"inline-{len(self.attachments) + 1}", content_type)

    def save_attachment(self, part: EmailMessage, filename: str | None, content_type: str) -> None:
        assert self._attachment_dir is not None
        data = decode_bytes(part)
        if not data:
            return
        base = safe_filename(filename or "", f"attachment-{len(self.attachments) + 1}")
        name = base
        stem, dot, ext = base.rpartition(".")
        counter = 2
        while name.lower() in self._used_names:
            name = f"{stem}-{counter}.{ext}" if dot else f"{base}-{counter}"
            counter += 1
        self._used_names.add(name.lower())
        target = self._attachment_dir / name
        target.write_bytes(data)
        self.attachments.append(
            {
                "name": filename or name,
                "saved_as": f"attachments/{name}",
                "content_type": content_type or "application/octet-stream",
                "size": len(data),
                "sha256": hashlib.sha256(data).hexdigest(),
            }
        )

    # -- main --------------------------------------------------------------
    def run(self) -> dict | None:
        data = self.source.read_bytes()
        file_hash = hashlib.sha256(data).hexdigest()[:8]
        msg = BytesParser(policy=policy.default).parsebytes(data)

        date_iso, dt = format_header_date(msg.get("date"))
        if dt is None:
            dt = datetime.fromtimestamp(self.source.stat().st_mtime, tz=timezone.utc)
            if not date_iso:
                date_iso = dt.isoformat(timespec="seconds")
        mail_id = f"{dt.strftime('%Y%m%d')}-{file_hash}"
        mail_dir = self.out_root / mail_id
        meta_path = mail_dir / "meta.json"
        if meta_path.exists() and not self.force:
            print(f"[skip] {mail_id} 已提取（{self.source.name}）。如需重新提取请加 --force。")
            return json.loads(meta_path.read_text(encoding="utf-8"))

        if mail_dir.exists():
            for old in sorted(mail_dir.rglob("*"), reverse=True):
                if old.is_file():
                    old.unlink()
                elif old.is_dir():
                    old.rmdir()

        self._attachment_dir = mail_dir / "attachments"
        self._attachment_dir.mkdir(parents=True, exist_ok=True)
        self.walk(msg)

        plain = clean_text("\n\n".join(p for p in self.plain_parts if p.strip()))
        html_raw = "\n".join(p for p in self.html_parts if p.strip())
        html_text = html_to_text(html_raw) if html_raw else ""
        body = plain or html_text
        body_source = "plain" if plain else ("html" if html_text else "none")
        if not body:
            self.notes.append("邮件正文为空，请人工检查原文或附件。")
        elif not plain and html_text:
            self.notes.append("邮件只有 HTML 正文，已转为纯文本；排版可能有少量损失。")

        (mail_dir / "body.txt").write_text(body + ("\n" if body else ""), encoding="utf-8")
        if html_raw:
            (mail_dir / "body.html").write_text(html_raw, encoding="utf-8")
        if not self.attachments:
            try:
                self._attachment_dir.rmdir()
            except OSError:
                pass

        sender_name, sender_addr = parseaddr(str(msg.get("from") or ""))
        meta = {
            "id": mail_id,
            "source_file": self.source.name,
            "subject": clean_text(str(msg.get("subject") or "")) or "（无主题）",
            "from": {"name": sender_name, "address": sender_addr},
            "to": str(msg.get("to") or ""),
            "date": date_iso,
            "date_raw": str(msg.get("date") or ""),
            "message_id": str(msg.get("message-id") or ""),
            "in_reply_to": str(msg.get("in-reply-to") or ""),
            "body_file": "body.txt",
            "body_source": body_source,
            "body_chars": len(body),
            "attachments": self.attachments,
            "notes": self.notes,
        }
        meta_path.write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(
            f"[ok] {mail_id} · {meta['subject']} · 正文 {len(body)} 字 · 附件 {len(self.attachments)} 个 → {mail_dir}"
        )
        return meta


def refresh_index(out_root: Path) -> None:
    entries = []
    if out_root.exists():
        for meta_path in sorted(out_root.glob("*/meta.json")):
            try:
                meta = json.loads(meta_path.read_text(encoding="utf-8"))
            except (OSError, json.JSONDecodeError):
                continue
            mail_dir = meta_path.parent
            entries.append(
                {
                    "id": meta.get("id", mail_dir.name),
                    "subject": meta.get("subject", ""),
                    "from": meta.get("from", {}),
                    "date": meta.get("date", ""),
                    "body_chars": meta.get("body_chars", 0),
                    "attachments": len(meta.get("attachments", [])),
                    "has_draft": (mail_dir / "draft.md").exists(),
                    "has_questions": (mail_dir / "questions.md").exists(),
                }
            )
    entries.sort(key=lambda item: item.get("date", ""), reverse=True)
    out_root.mkdir(parents=True, exist_ok=True)
    (out_root / "index.json").write_text(
        json.dumps(entries, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Extract .eml submissions into mail/work/<id>/")
    parser.add_argument("files", nargs="*", help="specific .eml files (default: all mail/inbox/*.eml)")
    parser.add_argument("--inbox", type=Path, default=DEFAULT_INBOX, help="inbox directory")
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT, help="output work directory")
    parser.add_argument("--force", action="store_true", help="re-extract mail that was already processed")
    args = parser.parse_args(argv)

    if args.files:
        files = [Path(item) for item in args.files]
    else:
        inbox = args.inbox
        if not inbox.exists():
            inbox.mkdir(parents=True, exist_ok=True)
            print(f"[mail] 已创建收件目录 {inbox}", file=sys.stderr)
            print("[mail] 请把导出的 .eml 文件放到 mail/inbox/ 后再运行，或把 .eml 路径直接作为参数传入。", file=sys.stderr)
            return 1
        files = sorted(path for path in inbox.iterdir() if path.is_file() and path.suffix.lower() == ".eml")
    if not files:
        print("[mail] 没有可处理的 .eml 文件。", file=sys.stderr)
        return 1

    out_root = args.out.resolve()
    out_root.mkdir(parents=True, exist_ok=True)
    failed = 0
    for path in files:
        if not path.is_file():
            print(f"[err] 文件不存在：{path}", file=sys.stderr)
            failed += 1
            continue
        try:
            Extractor(path, out_root, force=args.force).run()
        except Exception as exc:  # noqa: BLE001
            print(f"[err] {path}: {exc}", file=sys.stderr)
            failed += 1
    refresh_index(out_root)
    print(f"[mail] 完成。整理索引：{out_root / 'index.json'}")
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
