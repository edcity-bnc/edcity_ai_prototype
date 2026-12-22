import http.server


class TestServer(http.server.ThreadingHTTPServer):
    # Concurrent browser workers can exhaust the default five-connection queue.
    request_queue_size = 128


http.server.test(
    HandlerClass=http.server.SimpleHTTPRequestHandler,
    ServerClass=TestServer,
    bind="127.0.0.1",
    port=41837,
)
