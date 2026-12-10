import json
from pathlib import Path
from urllib.parse import parse_qsl

STATIC_FILE = Path(__file__).resolve().parent / "static" / "sample.html"


def application(environ, start_response):
    path = environ.get("PATH_INFO", "/")
    status = "200 OK"
    content_type = "text/html; charset=utf-8"
    if path == "/sample.html":
        body = STATIC_FILE.read_bytes()
    elif path == "/bench/dynamic/":
        body = ("<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><title>Benchmark</title></head><body><h1>Benchmark document</h1>" + "".join("<p>Static and dynamic response benchmark.</p>" for _ in range(100)) + "</body></html>\n").encode()
    elif path == "/":
        content_type = "application/json; charset=utf-8"
        try:
            length = int(environ.get("CONTENT_LENGTH") or 0)
            if not 0 <= length <= 1048576:
                raise ValueError("Invalid body length")
            post = []
            if environ.get("REQUEST_METHOD") == "POST":
                if environ.get("CONTENT_TYPE", "").split(";")[0] != "application/x-www-form-urlencoded":
                    status = "415 Unsupported Media Type"
                else:
                    post = parse_qsl(environ["wsgi.input"].read(length).decode("utf-8"), keep_blank_values=True)
            body = json.dumps({"GET": parse_qsl(environ.get("QUERY_STRING", ""), keep_blank_values=True), "POST": post}, ensure_ascii=False).encode()
        except (ValueError, UnicodeError):
            status, body = "400 Bad Request", b'{"error":"Invalid request"}'
    else:
        status, body = "404 Not Found", b"Not found"
        content_type = "text/plain"
    start_response(status, [("Content-Type", content_type), ("Content-Length", str(len(body)))])
    return [body]
